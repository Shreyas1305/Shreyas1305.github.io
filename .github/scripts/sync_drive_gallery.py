"""Mirror public gallery folders and explicitly approved school certificates."""
import argparse
import hashlib
import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

import fitz
import gdown
from PIL import Image, ImageOps

GALLERY = Path("assets/gallery")
STATE = Path(".github/drive-gallery-state.json")
FOLDERS = {
    "photos": "12xU2Z4NKj_XxoQZUZyfYQpoZlhwYsSQP",
    "volunteering": "1ROdsZwDNwDLD0pcJJtfRstpkrhKSbVh8",
    "participation": "1CfNheiw-goTefQiq8pYM2R3Q6Fz0Dimz",
}
# Only these explicitly approved files may be imported from the certification root.
SCHOOL_ROOT = "1mURC3fam_6uSUlm87t9bzAC2Uh6aCWR3"
SCHOOL_IDS = {
    "1ty2xl93-_vvAx9OTmkKgCYhb0gIKjjOP",
    "1m-iJkwXjabS1gklpgbG-laVudIdHJjnl",
    "1m-Znc71OCF5S_kN5JhpD7UnSoV9o2unY",
    "11LVyDv-C2dASNYYZd_-x5_8ksY5xQ5fk",
}
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic", ".heif", ".bmp", ".tiff", ".tif"}
VIDEO_EXTS = {".mp4", ".mov", ".webm", ".m4v", ".avi", ".mkv", ".ogg", ".3gp"}
PUBLIC_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".mp4", ".webm", ".ogg"}
SUPPORTED = IMAGE_EXTS | VIDEO_EXTS | {".pdf"}

def digest(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def clean_name(name):
    return re.sub(r"[\x00-\x1f\x7f/\\]", "_", name).strip()

def valid_output(name):
    return isinstance(name, str) and name == Path(name).name and "/" not in name and "\\" not in name and Path(name).suffix.lower() in PUBLIC_EXTS and not name.startswith(".")

def load_state():
    raw = json.loads(STATE.read_text()) if STATE.exists() else {}
    legacy = raw.get("version") != 2
    records = {k: {"outputs": v, "missing": 0} for k, v in raw.items()} if legacy else raw["sources"]
    for rec in records.values():
        if not isinstance(rec["outputs"], list) or not all(valid_output(n) for n in rec["outputs"]):
            raise ValueError("Invalid ownership state; refusing to change gallery")
    return records, legacy

def list_sources():
    sources = {}
    for category, folder in FOLDERS.items():
        entries = gdown.download_folder(id=folder, skip_download=True, quiet=True, use_cookies=False)
        if entries is None:
            raise RuntimeError("Cannot list folder " + category)
        for item in entries:
            name = clean_name(Path(item.path).name)
            if Path(name).suffix.lower() not in SUPPORTED or name.startswith("."):
                continue
            if item.id in sources:
                raise RuntimeError("Source appears in multiple folders: " + item.id)
            sources[item.id] = {"name": name, "category": category}
    # List the root only to locate the four approved IDs; never download other root files.
    entries = gdown.download_folder(id=SCHOOL_ROOT, skip_download=True, quiet=True, use_cookies=False)
    if entries is None:
        raise RuntimeError("Cannot list approved school certificates")
    for item in entries:
        if item.id not in SCHOOL_IDS or item.id in sources:
            continue
        name = clean_name(Path(item.path).name)
        if Path(name).suffix.lower() == ".pdf" and not name.startswith("."):
            sources[item.id] = {"name": name, "category": "school"}
    return sources

def download(key, dest):
    if not gdown.download(id=key, output=str(dest), quiet=True, use_cookies=False):
        raise RuntimeError("Cannot download " + key)

def rotation_angle(osd):
    rotate = re.search(r"(?m)^Rotate:\s*(\d+)", osd)
    confidence = re.search(r"(?m)^Orientation confidence:\s*([\d.]+)", osd)
    if rotate and confidence and float(confidence[1]) >= 15 and int(rotate[1]) in (90, 180, 270):
        return int(rotate[1])
    return 0

def orient_certificate(img, work):
    # Conservative OCR orientation detection; never rotate an uncertain page.
    sample = img.copy()
    sample.thumbnail((1800, 1800))
    path = work / "orientation.png"
    sample.save(path, dpi=(300, 300))
    try:
        result = subprocess.run(["tesseract", str(path), "stdout", "--psm", "0", "-l", "osd"],
                                capture_output=True, text=True, timeout=30)
        angle = rotation_angle(result.stdout) if result.returncode == 0 else 0
        if angle:
            print("OCR orientation: rotated clockwise", angle)
            return img.rotate(-angle, expand=True)
    except subprocess.TimeoutExpired:
        print("OCR orientation timed out; retained original orientation")
    finally:
        path.unlink(missing_ok=True)
    return img

def convert(src, rec, work):
    suffix = Path(rec["name"]).suffix.lower()
    results = []
    if suffix == ".pdf":
        with fitz.open(src) as doc:
            if not len(doc):
                raise ValueError("Empty PDF")
            for i, page in enumerate(doc, 1):
                scale = min(2400 / max(page.rect.width, page.rect.height), 3)
                pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=False)
                img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
                img = orient_certificate(img, work)
                p = work / f"render-{i}.jpg"
                img.save(p, quality=90, optimize=True)
                results.append(p)
    elif suffix in IMAGE_EXTS:
        if suffix in {".heic", ".heif"}:
            from pillow_heif import register_heif_opener
            register_heif_opener()
        with Image.open(src) as im:
            if suffix == ".gif" and getattr(im, "is_animated", False):
                p = work / "render.gif"
                shutil.copyfile(src, p)
            else:
                img = ImageOps.exif_transpose(im).convert("RGB")
                img.thumbnail((2400, 2400))
                if rec["category"] != "photos":
                    img = orient_certificate(img, work)
                p = work / "render.jpg"
                img.save(p, quality=88, optimize=True)
            results = [p]
    else:
        p = work / "render.mp4"
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(src),
                        "-map", "0:v:0", "-map", "0:a:0?", "-vf", "scale=720:720:force_original_aspect_ratio=decrease:force_divisible_by=2",
                        "-c:v", "libx264", "-preset", "fast", "-crf", "25", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", str(p)], check=True)
        results = [p]
    if any(p.stat().st_size >= 95 * 1024 * 1024 for p in results):
        raise ValueError("Converted file exceeds 95 MiB: " + rec["name"])
    return results

def allocate(key, rec, outputs, preferred, used):
    stem = Path(rec["name"]).stem.strip(". ")[:150] or key
    def names(base):
        if len(outputs) > 1:
            return [f"{base}-page-{i}{p.suffix.lower()}" for i, p in enumerate(outputs, 1)]
        return [base + outputs[0].suffix.lower()]
    def available(candidates):
        return len(set(n.casefold() for n in candidates)) == len(candidates) and all(valid_output(n) and n.casefold() not in used for n in candidates)
    if len(preferred) == len(outputs) and all(Path(n).suffix.lower() == p.suffix.lower() for n,p in zip(preferred,outputs)) and available(preferred):
        chosen = preferred
    else:
        chosen = names(stem)
        i = 0
        while not available(chosen):
            i += 1
            chosen = names(stem + "-" + key[-8:] + (f"-{i}" if i > 1 else ""))
    used.update(n.casefold() for n in chosen)
    return chosen

def sync(allow_mass_delete=False):
    GALLERY.mkdir(parents=True, exist_ok=True)
    old, legacy = load_state()
    current = list_sources()
    missing = set(old) - set(current)
    if legacy and missing:
        raise RuntimeError("Migration requires every previously tracked source to be visible; missing: " + ", ".join(sorted(missing)))
    for category in [*FOLDERS, 'school']:
        previous = [k for k,v in old.items() if v.get("category") == category]
        absent = [k for k in previous if k not in current]
        if previous and (len(absent) == len(previous) or len(absent) > max(3, len(previous)//2)) and not allow_mass_delete:
            raise RuntimeError("Large/empty folder deletion blocked for " + category + "; verify Drive and manually run with allow_mass_delete")
    if old and not current and not allow_mass_delete:
        raise RuntimeError("Empty Drive listing blocked")
    owned = {n for rec in old.values() for n in rec["outputs"]}
    manual = {p.name for p in GALLERY.iterdir() if p.is_file() and valid_output(p.name) and p.name not in owned}
    used = {n.casefold() for n in manual}
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        staged = work / "publish"
        staged.mkdir()
        # Public Drive folder listings do not expose reliable revisions. Hash downloaded bytes.
        paths = {}
        for key, rec in sorted(current.items()):
            if not re.fullmatch(r"[A-Za-z0-9_-]+", key):
                raise ValueError("Invalid Drive ID")
            folder = work / key
            folder.mkdir()
            src = folder / ("source" + Path(rec["name"]).suffix.lower())
            download(key, src)
            rec["sha256"] = digest(src)
            rec["missing"] = 0
            paths[key] = src
        # An old ID replaced by a new ID of the same name in the same folder is immediate.
        active_names = {(v["category"], v["name"].casefold()) for v in current.values()}
        active_hashes = {v["sha256"] for v in current.values()}
        retained = {}
        for key in sorted(missing):
            rec = dict(old[key])
            if (rec.get("category"), rec.get("name", "").casefold()) in active_names:
                print("Replaced old source:", rec.get("name", key))
                continue
            rec["missing"] = rec.get("missing", 0) + 1
            if rec["missing"] < 2:
                retained[key] = rec
                if rec.get("sha256") not in active_hashes:
                    used.update(n.casefold() for n in rec["outputs"])
            else:
                print("Confirmed removal:", rec.get("name", key))
        groups = {}
        for key, rec in current.items():
            groups.setdefault(rec["sha256"], []).append(key)
        # Stable canonical file: favor existing owner, then certificates, then name and ID.
        new = {}
        hash_outputs = {}
        for sha, keys in sorted(groups.items(), key=lambda pair: min(pair[1])):
            keys.sort(key=lambda k: (not bool(old.get(k, {}).get("sha256") == sha and old[k].get("canonical") == k), current[k]["category"] == "photos", k not in old, current[k]["name"].casefold(), k))
            key = keys[0]
            rec = current[key]
            prior = old.get(key, {})
            same_name = prior.get("name", rec["name"]) == rec["name"]
            previous_outputs = prior.get("outputs", []) if same_name else []
            reusable = (prior.get("sha256") == sha and prior.get("category") == rec["category"] and same_name
                        and prior.get("canonical") == key and bool(previous_outputs)
                        and all((GALLERY/n).is_file() for n in previous_outputs))
            if reusable:
                files = [GALLERY/n for n in previous_outputs]
            else:
                files = convert(paths[key], rec, paths[key].parent)
            names = allocate(key, rec, files, previous_outputs, used)
            for name, file in zip(names, files):
                if file != GALLERY/name:
                    shutil.copyfile(file, staged/name)
            for member in keys:
                new[member] = {**current[member], "canonical": key, "outputs": names}
            hash_outputs[sha] = names
            if not reusable or len(keys)>1:
                print("Synced:", rec["name"], "->", ", ".join(names), "sources:", len(keys))
        for key, rec in retained.items():
            if rec.get("sha256") in hash_outputs:
                rec["outputs"] = hash_outputs[rec["sha256"]]
            new[key] = rec
        desired = {n for rec in new.values() for n in rec["outputs"]}
        # Validate the complete plan before touching the checkout.
        for name in desired:
            if not (staged/name).is_file() and not (GALLERY/name).is_file():
                raise RuntimeError("Missing planned output: " + name)
        items = []
        categories = {}
        for rec in new.values():
            for name in rec["outputs"]:
                category = "certificate" if rec.get("category") != "photos" or Path(rec.get("name","")).suffix.lower() == ".pdf" else "photo"
                if categories.get(name) != "certificate":
                    categories[name] = category
        for name in sorted(desired | manual, key=lambda n: (n.casefold(), n)):
            path = staged/name if (staged/name).is_file() else GALLERY/name
            items.append({"name": name, "sha256": digest(path), "category": categories.get(name, "manual")})
        manifest = {"version": 2, "items": items, "sources": {k:v["outputs"] for k,v in sorted(new.items())}}
        for p in staged.iterdir():
            shutil.copyfile(p, GALLERY/p.name)
        for n in owned - desired:
            (GALLERY/n).unlink(missing_ok=True)
        STATE.parent.mkdir(parents=True, exist_ok=True)
        STATE.write_text(json.dumps({"version":2,"sources":new}, indent=2, sort_keys=True, ensure_ascii=False)+"\n")
        (GALLERY/"manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False)+"\n")
        print("Gallery:", len(items), "items;", len(current), "live sources;", len(retained), "pending removals")

def self_test():
    global GALLERY, STATE, list_sources, download, orient_certificate
    with tempfile.TemporaryDirectory() as tmp:
        root=Path(tmp)
        GALLERY=root/"gallery"; GALLERY.mkdir()
        STATE=root/"state.json"
        fixture=root/"fixtures";fixture.mkdir()
        records={}
        files={}
        list_sources=lambda: {k:dict(v) for k,v in records.items()}
        download=lambda key,dest: shutil.copyfile(files[key],dest)
        orient_certificate=lambda img,work: img
        def image(key,color):
            p=fixture/(key+".jpg");Image.new("RGB",(80,50),color).save(p);files[key]=p
        def pdf(key,n):
            p=fixture/(key+".pdf")
            with fitz.open() as doc:
                for i in range(n):
                    page=doc.new_page(width=200,height=100)
                    page.insert_text((20,30), "Certificate "+str(i))
                if p.exists(): p.unlink()
                doc.save(p)
            files[key]=p
        def add(key,name,category):
            records[key]={"name":name,"category":category}
        def manifest():
            return json.loads((GALLERY/"manifest.json").read_text())
        def names():
            return {v["name"] for v in manifest()["items"]}
        image("a","red"); image("b","blue"); pdf("p",3)
        add("a","a.jpg","photos");add("b","b.jpg","photos");add("p","proof.pdf","participation")
        Image.new("RGB",(20,20),"green").save(GALLERY/"manual.jpg")
        sync();assert names()=={"a.jpg","b.jpg","manual.jpg","proof-page-1.jpg","proof-page-2.jpg","proof-page-3.jpg"}
        sha=next(v["sha256"] for v in manifest()["items"] if v["name"]=="a.jpg")
        image("a","yellow");sync();assert next(v["sha256"] for v in manifest()["items"] if v["name"]=="a.jpg")!=sha
        records["a"]["name"]="renamed.jpg";sync();assert "renamed.jpg" in names() and "a.jpg" not in names()
        pdf("p",2);sync();assert "proof-page-3.jpg" not in names()
        add("dup","duplicate.jpg","photos");files["dup"]=files["a"];sync();assert manifest()["sources"]["dup"]==manifest()["sources"]["a"]
        del records["b"];image("c","black");add("c","b.jpg","photos");sync();assert "b" not in manifest()["sources"] and "b.jpg" in names()
        del records["c"];sync();assert "b.jpg" in names();sync();assert "b.jpg" not in names()
        add("collision","manual.jpg","photos");image("collision","purple");sync();assert "manual.jpg" in names() and "manual-ollision.jpg" in names()
        del records["p"]
        before=(GALLERY/"manifest.json").read_bytes()
        try: sync()
        except RuntimeError: pass
        else: raise AssertionError("empty folder guard failed")
        assert (GALLERY/"manifest.json").read_bytes()==before
        sync(True);sync(True);assert not any(n.startswith("proof") for n in names())
        assert rotation_angle("Rotate: 90\nOrientation confidence: 16.0\n")==90
        assert rotation_angle("Rotate: 180\nOrientation confidence: 3.0\n")==0
        print("PASS: add, replace, rename, PDF shrink, dedup, reupload, guarded delete, manual collision, OCR threshold")

if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--allow-mass-delete", action="store_true")
    parser.add_argument("--self-test", action="store_true")
    args=parser.parse_args()
    if args.self_test: self_test()
    else: sync(args.allow_mass_delete)
