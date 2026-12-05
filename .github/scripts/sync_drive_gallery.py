"""Append new public Drive gallery uploads; never publish other Drive folders."""
import json
import re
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
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic", ".heif", ".bmp", ".tiff", ".tif"}
VIDEO_EXTS = {".mp4", ".mov", ".webm", ".m4v", ".avi", ".mkv", ".ogg", ".3gp"}
PUBLIC_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".mp4", ".webm", ".ogg"}
GALLERY.mkdir(parents=True, exist_ok=True)
state = json.loads(STATE.read_text()) if STATE.exists() else {}
initial = set(json.loads((GALLERY / "manifest.json").read_text())) if (GALLERY / "manifest.json").exists() else set()

def clean_name(name):
    name = name.replace("\\", "_").replace("/", "_")
    return re.sub(r"[\x00-\x1f\x7f]", "_", name).strip()

def outputs_for_existing(name, suffix):
    if suffix == ".pdf":
        stem = Path(name).stem
        one = GALLERY / (stem + ".jpg")
        if one.name in initial and one.is_file():
            return [one.name]
        pattern = re.compile(re.escape(stem) + r"-page-(\d+)\.jpg$", re.I)
        pages = [(int(m.group(1)), p.name) for p in GALLERY.iterdir() if (m := pattern.fullmatch(p.name))]
        if pages and all(p in initial for _, p in pages):
            return [p for _, p in sorted(pages)]
    elif name in initial and (GALLERY / name).is_file():
        return [name]
    return []

def convert(src, name, suffix, work, file_id):
    stem = Path(name).stem
    if not stem or stem in (".", ".."):
        stem = file_id
    def target(n):
        p = work / n
        if (GALLERY / n).exists():
            raise FileExistsError(n)
        return p
    def build(stem):
        if suffix == ".pdf":
            with fitz.open(src) as doc:
                if not len(doc):
                    raise ValueError("Empty PDF")
                files = []
                for i, page in enumerate(doc, 1):
                    scale = min(2400 / max(page.rect.width, page.rect.height), 3)
                    pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=False)
                    img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
                    p = target(f"{stem}-page-{i}.jpg")
                    img.save(p, quality=90, optimize=True)
                    files.append(p)
                return files
        if suffix in IMAGE_EXTS:
            if suffix in {".heic", ".heif"}:
                from pillow_heif import register_heif_opener
                register_heif_opener()
            with Image.open(src) as im:
                if suffix == ".gif" and getattr(im, "is_animated", False):
                    p = target(stem + ".gif")
                    import shutil
                    shutil.copyfile(src, p)
                else:
                    im = ImageOps.exif_transpose(im).convert("RGB")
                    im.thumbnail((2400, 2400))
                    p = target(stem + ".jpg")
                    im.save(p, quality=88, optimize=True)
                return [p]
        p = target(stem + ".mp4")
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(src),
                        "-map", "0:v:0", "-map", "0:a:0?", "-vf", "scale=720:720:force_original_aspect_ratio=decrease:force_divisible_by=2",
                        "-c:v", "libx264", "-preset", "fast", "-crf", "25", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", str(p)], check=True)
        return [p]
    try:
        files = build(stem)
    except FileExistsError:
        for p in work.iterdir():
            if p != src and p.is_file():
                p.unlink()
        files = build(stem + "-" + file_id[-8:])
    if any(p.stat().st_size >= 95 * 1024 * 1024 for p in files):
        raise ValueError("File exceeds safe GitHub size; trim or compress before uploading")
    for p in files:
        p.replace(GALLERY / p.name)
    return [p.name for p in files]

def main():
    errors = []
    for category, folder in FOLDERS.items():
        try:
            entries = gdown.download_folder(id=folder, skip_download=True, quiet=True, use_cookies=False)
            if entries is None:
                raise RuntimeError("Could not list public Drive folder")
        except Exception as e:
            errors.append(f"{category}: {e}")
            continue
        for item in entries:
            name = clean_name(Path(item.path).name)
            suffix = Path(name).suffix.lower()
            if suffix not in IMAGE_EXTS | VIDEO_EXTS | {".pdf"} or name.startswith("."):
                continue
            key = item.id
            if key in state and all((GALLERY / n).is_file() for n in state[key]):
                continue
            try:
                existing = outputs_for_existing(name, suffix)
                if existing and key not in state and not any(set(existing) & set(v) for v in state.values()):
                    state[key] = existing
                    continue
                with tempfile.TemporaryDirectory() as temp:
                    work = Path(temp)
                    src = work / ("source" + suffix)
                    if not gdown.download(id=key, output=str(src), quiet=True, use_cookies=False):
                        raise RuntimeError("Download failed")
                    state[key] = convert(src, name, suffix, work, key)
                print("Synced:", name, "->", ", ".join(state[key]))
            except Exception as e:
                errors.append(f"{name}: {e}")
    if errors:
        raise SystemExit("Sync stopped without committing:\n" + "\n".join(errors))
    STATE.parent.mkdir(parents=True, exist_ok=True)
    STATE.write_text(json.dumps(state, indent=2, sort_keys=True) + "\n")
    names = sorted(p.name for p in GALLERY.iterdir() if p.is_file() and p.suffix.lower() in PUBLIC_EXTS)
    (GALLERY / "manifest.json").write_text(json.dumps(names, indent=2, ensure_ascii=False) + "\n")
    print(f"Gallery: {len(names)} files")

if __name__ == "__main__":
    main()
