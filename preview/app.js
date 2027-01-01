'use strict';
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));
const root = document.documentElement,
  de = root.lang === 'de',
  t = (en, ger) => (de ? ger : en);
function save(key, value) {
  try {
    localStorage.setItem('sp-preview-' + key, value);
  } catch {}
}
const lang = $('#lang'),
  menu = $('#menu'),
  theme = $('#theme');
if (de) {
  document.title = 'Shreyas Patil | Robotikingenieur';
  $$('[data-de]').forEach((el) => (el.textContent = el.dataset.de));
  lang.textContent = 'EN';
  lang.lang = 'en';
  lang.ariaLabel = 'English';
  menu.ariaLabel = 'Menü';
  $$('.close').forEach((button) => (button.ariaLabel = 'Schließen'));
  $('#prev').ariaLabel = 'Zurück';
  $('#next').ariaLabel = 'Weiter';
  projects.forEach((p, i) => {
    const [title, name, summary, ...story] = germanProjects[i];
    Object.assign(p, { title, name, summary, story });
    if (p.category === 'Vision & AI') p.category = 'Bildverarbeitung & KI';
  });
  jobs.forEach((job, i) => {
    const [title, dates, ...tasks] = germanJobs[i];
    Object.assign(job, { title, dates, tasks, location: job.location.replace('India', 'Indien') });
  });
  education[0][1] = education[0][1].replace('Graduated 2 July', 'Abschluss am 2. Juli');
  education[1][1] = education[1][1]
    .replace('Mathematics', 'Mathematik')
    .replace('Chemistry', 'Chemie')
    .replace('Physics', 'Physik');
  awards.forEach((a, i) => {
    a[1] = germanAwards[i];
    a[2] = ['1. Platz', '2. Platz', '1. Platz', 'Sieger', '2. Platz', '3. Platz'][i];
  });
  courses.forEach((c, i) => (c[1] = germanCourses[i]));
  skills.forEach((s, i) => {
    s[0] = [
      'Robotersimulation',
      'CAD und Prototypenbau',
      'Eingebettete Systeme und SPS',
      'Programmierung und Werkzeuge',
    ][i];
    s[1] = s[1].replace('3D printing', '3D-Druck').replace(' and ', ' und ');
  });
}
lang.onclick = () => {
  save('lang', t('de', 'en'));
  location.reload();
};
function paintTheme() {
  const dark = root.dataset.theme === 'dark';
  theme.textContent = dark ? '☀️' : '🌙';
  theme.ariaLabel = theme.title = dark ? t('Light mode', 'Heller Modus') : t('Dark mode', 'Dunkler Modus');
}
paintTheme();
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  save('theme', root.dataset.theme);
  paintTheme();
};
function showMenu(open) {
  $('#links').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => showMenu(menu.getAttribute('aria-expanded') === 'false');
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) showMenu(false);
});
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const words = t(
  ['Robotics Engineer', 'Robot Programmer', 'CAD Designer'],
  ['Robotikingenieur', 'Roboterprogrammierer', 'CAD-Konstrukteur'],
);
let tick;
function typewriter() {
  clearTimeout(tick);
  let word = 0,
    n = 0,
    remove = false;
  const role = $('#specialty');
  if (motion.matches) {
    role.textContent = words[0];
    return;
  }
  function step() {
    const value = words[word];
    n += remove ? -1 : 1;
    role.textContent = value.slice(0, n);
    let delay = remove ? 50 : 70;
    if (n === value.length) {
      remove = true;
      delay = 1550;
    }
    if (!n) {
      word = (word + 1) % words.length;
      remove = false;
      delay = 145;
    }
    tick = setTimeout(step, delay);
  }
  step();
}
typewriter();
motion.addEventListener('change', typewriter);
const esc = (str) =>
  String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const pic = (src, alt = '') => `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
const external = (href, label, cls = 'small') =>
  `<a href="${esc(href)}" class="${cls}" target="_blank" rel="noopener">${esc(label)}</a>`;
const action = (action, label = t('Details', 'Details'), cls = 'solid') =>
  `<button class="${cls}" data-open="${action}">${esc(label)}</button>`;
const tags = (list) =>
  `<div class="tags row">${list.map((s) => `<span class="tag">${s}</span>`).join('')}</div>`;
const ul = (list) => `<ul>${list.map((s) => `<li>${s}</li>`).join('')}</ul>`;
const galleryPath = (file) => '../assets/gallery/' + encodeURIComponent(file);
const projectPath = (p) => '../' + p.image;
const cover = (file, alt, open, extra = '') =>
  `<button class="media" data-open="${open}" aria-label="${esc(alt)}">${pic(file)}${extra}</button>`;
const first = jobs[0],
  intern = jobs[1];
$('#career').innerHTML = `
<div class="current"><p class="green">${first.title} · ${first.company} · ${first.dates}</p>
<p>${t('In Belagavi, I develop motor controls for precise positioning in azimuth and elevation. I select the hardware, assemble prototypes and run hardware-in-the-loop tests on the motor controls.', 'In Belagavi entwickle ich Systeme, die Mechanismen präzise ausrichten. Ich wähle die Hardware aus, baue Prototypen und prüfe die Motorsteuerungen mit realen Komponenten im Regelkreis.')}</p>
${action('job0', t('More about my role', 'Mehr zu meiner Arbeit'), 'more')}</div>
<article class="feature">
<figure class="visual">${pic(projectPath(projects[1]), projects[1].alt)}<figcaption>${t('My FANUC RoboGuide project', 'Mein FANUC-RoboGuide-Projekt')}</figcaption></figure>
<div class="content"><span class="eyebrow">${t('ARAPL · Internship', 'ARAPL · Praktikum')}</span>
<h3>${t('Robotic welding simulation', 'Simulation von Schweißrobotern')}</h3><p class="timing">${t('Pune · Jan – Jun 2026', 'Pune · Jan. – Juni 2026')}</p>
<p>${intern.tasks[0]}</p>
${ul([t('Checked robot reach, collisions and cycle times.', 'Reichweite, Kollisionen und Taktzeiten geprüft.'), t('Scheduled automatic torch cleaning to address weld spatter.', 'Automatische Brennerreinigung gegen Schweißspritzer eingeplant.')])}
${tags(['FANUC', 'Panasonic', 'Delta', 'Process Simulate'])}<div class="row">${action('job1', t('Internship details', 'Zum Praktikum'))}</div></div></article>`;
const school = [
  [
    'IMG_2268.JPG',
    t('B.Tech in Automation & Robotics', 'B.Tech in Automatisierung und Robotik'),
    t(
      'Sharad Institute of Technology College of Engineering, Yadrav. Class of 2026, CGPA 8.16/10.',
      'Sharad Institute of Technology College of Engineering, Yadrav. Abschluss 2026, CGPA 8,16/10.',
    ),
  ],
  [
    'IMG-20250328-WA0024.jpg',
    t('Student leadership', 'Studentisches Engagement'),
    t(
      'I served as vice president of the Automation & Robotics department and helped run Impetus and Innovation.',
      'Als studentischer Vizepräsident der Abteilung Automatisierung und Robotik organisierte ich Impetus und Innovation mit.',
    ),
  ],
  [
    '20251001_153910.jpg',
    t('Events & volunteering', 'Veranstaltungen und Ehrenamt'),
    t(
      'Alongside campus events like VolksFest, I volunteered at blood drives and tree planting activities.',
      'Neben Veranstaltungen wie dem VolksFest half ich bei Blutspendeaktionen und Baumpflanzungen.',
    ),
  ],
];
$('#academic').innerHTML = school
  .map(
    ([file, title, info], i) => `<article class="card">
${cover(galleryPath(file), title, 'edu' + i)}
<div class="content"><h3>${title}</h3><p>${info}</p><div class="row">${action('edu' + i)}</div></div></article>`,
  )
  .join('');
const awardPath = (a) => '../assets/awards/' + a[3][0] + '.jpg';
$('#prizes').innerHTML = awards
  .map((a, i) => {
    const [title, desc, rank, files] = a;
    const badge = `<span class="medal ${['', 'silver', '', '', 'silver', 'bronze'][i]}">${rank}</span>`;
    const image = files
      ? cover(awardPath(a), title, 'award' + i, badge)
      : `<a class="media" href="${a[4][1]}" target="_blank" rel="noopener">${pic(galleryPath('20241023_084610.jpg'), t('Campus robotics competition', 'Robotikwettbewerb'))}${badge}</a>`;
    return `<article class="card prize" ${i >= 3 ? 'hidden' : ''}>${image}<div class="content"><h3>${title}</h3><p>${desc}</p><div class="row">${files ? action('award' + i, t('View photo', 'Foto ansehen'), 'more') : external(a[4][1], t('View robot on GitHub', 'Roboter auf GitHub'), 'more')}</div></div></article>`;
  })
  .join('');
const hand = projects[4],
  demo = galleryPath('20250710_101351.mp4');
const projectButtons = (i) =>
  `<div class="row">${action('project' + i)}${external(projects[i].repo, 'GitHub')}</div>`;
$('#featured').innerHTML = `
<article class="feature">
<figure class="visual"><video controls muted loop playsinline preload="none" aria-label="${esc(hand.name)}" poster="${projectPath(hand)}" src="${demo}"></video></figure>
<div class="content"><span class="eyebrow">${t('Featured project', 'Projekt im Fokus')}</span><h3>${hand.name}</h3><p>${hand.summary}</p><p>${hand.story[0]}</p>${tags(['ESP32', 'OpenCV', t('Voice control', 'Sprachsteuerung')])}${projectButtons(4)}</div>
</article>`;
const video = $('#featured video');
video.muted = true;
let started = false,
  pausedByPage = false;
if ('IntersectionObserver' in window) {
  new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) {
        if (!video.paused) {
          pausedByPage = true;
          video.pause();
        }
        return;
      }
      if (!motion.matches && !navigator.connection?.saveData && (!started || pausedByPage) && video.muted) {
        started = true;
        pausedByPage = false;
        video.play().catch(() => {});
      }
    },
    { threshold: 0.22 },
  ).observe(video);
}
const sequence = [0, 2, 5, 1, 3, 6, 7];
$('#builds').innerHTML = sequence
  .map((i, j) => {
    const p = projects[i];
    return `<article class="card" ${j >= 3 ? 'hidden' : ''}>
 ${cover(projectPath(p), p.name, 'project' + i, `<span class="category">${p.category}</span>`)}
 <div class="content"><h3>${p.title}</h3><p class="meta">${p.tags.slice(0, 3).join(' · ')}</p><p>${p.summary}</p>${projectButtons(i)}</div></article>`;
  })
  .join('');
$$('[data-disclose]').forEach((btn) => {
  const list = $('#' + btn.dataset.disclose);
  const original = btn.textContent;
  btn.onclick = () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? t('Show less', 'Weniger anzeigen') : original;
    Array.from(list.children)
      .slice(3)
      .forEach((el, i) => {
        el.hidden = !open;
        if (open) {
          el.classList.remove('waiting');
          el.style.setProperty('--lag', (i % 3) * 0.06 + 's');
          el.classList.add('arrived');
        }
      });
    if (open) list.children[3].scrollIntoView({ block: 'nearest' });
    else list.scrollIntoView({ block: 'start' });
  };
});
$('#social').innerHTML = socials.map(([name, url]) => external(url, name, 'solid')).join('');
$('#year').textContent = new Date().getFullYear();

// Artwork in the toolbox and the rotating background.
const vectors = [
  `<path d="M8 51h26l3 7H5zM12 51l4-18 9 1 4 17z"/><path d="m15 29 17-19 6 8-13 20zM37 7l17 13-5 7-20-10z" fill="currentColor"/><circle cx="35" cy="13" r="6"/><circle cx="20" cy="32" r="8"/><path d="M49 25v7m-8 9v-6l8-4 8 4v6" fill="none"/>`,
  `<path d="M32 4 57 18v28L32 60 7 46V18zM7 18l25 14 25-14M32 32v28" fill="currentColor"/><path d="m19 11 26 14v14L32 47 19 39V25l26-14" fill="none"/>`,
  `<rect x="11" y="11" width="42" height="42" rx="7" fill="currentColor"/><rect x="20" y="20" width="24" height="24" rx="3"/><path d="M22 4v7m10-7v7m10-7v7M22 53v7m10-7v7m10-7v7M4 22h7M4 32h7M4 42h7m42-20h7m-7 10h7m-7 10h7"/>`,
  `<rect x="4" y="8" width="56" height="40" rx="4" fill="currentColor"/><path d="m23 20-8 8 8 8m18-16 8 8-8 8m-6-20-6 24M32 48v8m-12 1h24" fill="none"/>`,
  `<path d="M32 15V8M2 36h60" stroke-width="6"/><circle cx="32" cy="7" r="4" fill="currentColor"/><rect x="7" y="16" width="50" height="39" rx="9" fill="currentColor"/><rect x="14" y="23" width="36" height="19" rx="9"/><path d="M24 30v5m16-5v5m-13 13h10" stroke-width="4"/>`,
  `<path d="m10 17 17 13m27-13L37 30M10 47l17-13m27 13L37 34" stroke-width="7"/><g fill="currentColor"><circle cx="12" cy="14" r="10"/><circle cx="52" cy="14" r="10"/><circle cx="12" cy="50" r="10"/><circle cx="52" cy="50" r="10"/></g><rect x="23" y="16" width="18" height="32" rx="8"/>`,
  `<path d="M10 37v-9l11-5 3-13h15l6 13 10 5v9z" fill="currentColor"/><path d="M14 30h36M24 17h16M27 37l-8 15h26l-8-15z"/><circle cx="15" cy="50" r="10" fill="currentColor"/><circle cx="49" cy="50" r="10" fill="currentColor"/>`,
  `<path d="M9 8h46v48H9z" fill="currentColor"/><path d="M9 18h46M9 46h46M24 18v8l8 7 8-7v-8M24 46v-7h16v7M18 13h3m6 0h2"/>`,
];
function drawing(i) {
  const color = ['#ffb647', '#9ad8fb', '#91dbb3', '#afbcff', '#eaa5c9', '#c2bbff', '#9ad8fb', '#ffcf80'][i];
  return `<svg aria-hidden="true" viewBox="0 0 64 64" style="color:${color}" fill="#f9fcff" stroke="#293854" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${vectors[i]}</svg>`;
}
const tools = [
  ['FANUC', 'RoboGuide', 0],
  ['Fusion 360', t('CAD & prototyping', 'CAD & Prototypen'), 1],
  ['ESP32', 'Arduino · PLC', 2],
  ['C++ & Python', 'Linux · Git', 3],
  ['ROS 2', 'turtlesim', 0],
  ['SolidWorks', 'CATIA · AutoCAD', 1],
  ['Raspberry Pi', 'ESP8266', 2],
  ['OpenCV', 'iRVision', 3],
];
$('#tools').innerHTML = tools
  .map(
    ([name, desc, k], i) =>
      `<button class="skill" data-open="skill${k}">${drawing(i)}${name}<small>${desc}</small></button>`,
  )
  .join('');
const wall = $('.wall');
function layoutWall() {
  const height = wall.clientHeight;
  const count = innerWidth <= 600 ? 0 : Math.ceil(height / 310) * 3;
  if (wall.childElementCount === count) return;
  wall.innerHTML = Array.from({ length: count }, (_, i) => drawing((i * 3 + 4) % 8)).join('');
  Array.from(wall.children).forEach((svg, i) => {
    const col = i % 3,
      row = Math.floor(i / 3);
    svg.style.left = [3, 31 + (row % 3) * 14, 88][col] + 4 * Math.sin(i * 11) + '%';
    svg.style.top = row * 310 + 68 + Math.round(Math.cos(i * 2) * 60) + 'px';
    svg.style.animationDelay = -i * 17 - 4 + 's';
  });
}
layoutWall();
if ('ResizeObserver' in window) new ResizeObserver(layoutWall).observe(wall);
if ('IntersectionObserver' in window && !motion.matches) {
  const fade = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.remove('waiting');
        el.classList.add('arrived');
        fade.unobserve(el);
      }),
    { rootMargin: '0px 0px -42px' },
  );
  $$('section>h2,.card:not([hidden]),.current,.feature,.skill,#photos,.lead').forEach((el) => {
    el.classList.add('waiting');
    if (el.matches('.skill,.card'))
      el.style.setProperty('--lag', 0.075 * ([...el.parentNode.children].indexOf(el) % 3) + 's');
    fade.observe(el);
  });
}

// Details, résumé, and media viewer.
const details = $('#details'),
  body = $('#body'),
  viewer = $('#viewer');
function popup(title, html) {
  $('#title').textContent = title;
  body.innerHTML = html;
  if (!details.open) details.showModal();
  details.scrollTop = 0;
}
function educationList() {
  return education
    .map(
      ([name, desc, time]) =>
        `<div class="item"><div><h3>${name}</h3><p>${time}</p><p>${desc}</p></div></div>`,
    )
    .join('');
}
function resume() {
  const cvJobs = jobs
    .map((j) => `<h4>${j.title} · ${j.company}</h4><p>${j.location} · ${j.dates}</p>${ul(j.tasks)}`)
    .join('');
  popup(
    t('Resume', 'Lebenslauf'),
    `<button class="solid" id="print">${t('Print / Save PDF', 'Drucken / Als PDF speichern')}</button>
 <article class="cv"><h2>Shreyas Patil</h2>
 <p>${first.title} · ${first.location} · <a href="mailto:${email}">${email}</a></p>
 <p>${external(socials[0][1], 'github.com/Shreyas1305', '')} · ${external(socials[1][1], 'linkedin.com/in/shreyaspatil13', '')}</p>
 <h3>${t('Experience', 'Berufserfahrung')}</h3>${cvJobs}
 <h3>${t('Education', 'Ausbildung')}</h3><h4>${education[0][0]}</h4><p>${education[0][1]} ${education[0][2]}</p>
 <h3>${t('Selected projects', 'Ausgewählte Projekte')}</h3>${[0, 4, 2].map((i) => `<p><b>${external(projects[i].repo, projects[i].title, '')}</b> · ${projects[i].summary}</p>`).join('')}
 <h3>${t('Technical skills', 'Technische Kenntnisse')}</h3>${skills.map(([name, s]) => `<p><b>${name}</b> · ${s}</p>`).join('')}
 <h3>${t('Recognition', 'Auszeichnungen')}</h3><p>${[0, 1, 2].map((i) => awards[i][0] + ' (' + awards[i][2] + ')').join(' · ')} · 2025</p>
 </article>`,
  );
  $('#print').onclick = () => window.print();
}
const eventDocs = [
  'IMPETUS 2K23.jpg',
  'IMPETUS 2K24.jpg',
  'INNOVATION 2K25.jpg',
  'PLACE_MASTER.jpg',
  'VOLKSFEST .jpg',
];
const projectGallery = [
  { name: '285A7399.JPG', label: t('Robotics exhibition', 'Robotikausstellung') },
  { name: '20241209_140454.jpg', label: t('Project team', 'Projektteam') },
  { name: 'IMG_1272.jpg', label: t('Student event', 'Studierendenveranstaltung') },
];
const isVideo = (name) => /\.(mp4|webm|mov)$/i.test(name);
const filename = (name) =>
  name
    .replace(/\.[^.]+$/, '')
    .replace(
      /^CERTIFICATIONS_OF_PATICIPATE-page-/i,
      t('Participation certificate ', 'Teilnahmebescheinigung '),
    )
    .replace(/^GREEN_SRUSHTI-page-/i, 'Green Srushti ')
    .replaceAll('_', ' ')
    .trim();
function galleryMedia(el, i) {
  const { name, category, label } = el;
  const kind = isVideo(name) ? 'video' : category === 'certificate' ? 'certificate' : 'photo';
  let caption = label || projectGallery.find((o) => o.name === name)?.label;
  if (!caption)
    caption =
      kind === 'certificate'
        ? filename(name)
        : kind === 'video'
          ? name.startsWith('VN')
            ? t('Award ceremony', 'Preisverleihung')
            : hand.name
          : t('Event & lab photos', 'Veranstaltungen und Labor');
  return { src: galleryPath(name), kind, caption, index: i };
}
let gallery = galleryBackup.map(galleryMedia);
fetch('../assets/gallery/manifest.json')
  .then((r) => (r.ok ? r.json() : null))
  .then((data) => {
    const valid = data?.items?.filter(
      (o) =>
        typeof o?.name === 'string' && /^[^/\\]+\.(?:jpe?g|webp|png|gif|avif|mp4|mov|webm)$/i.test(o.name),
    );
    if (valid?.length) gallery = valid.map(galleryMedia);
  })
  .catch(() => {});
function tile(media, i, group) {
  const movie = media.kind === 'video';
  const label = `${media.caption} · ${i + 1}`;
  const image = movie
    ? `<video muted playsinline preload="metadata" src="${media.src}#t=0.2"></video><span>▶ ${t('Video', 'Video')}</span>`
    : pic(media.src);
  return `<button class="tile" data-open="${group}${i}" aria-label="${esc(label)}">${image}</button>`;
}
const highlights = projectGallery.map(galleryMedia);
$('#photos').innerHTML = highlights.map((item, i) => tile(item, i, 'highlight')).join('');
let shown = [],
  slides = [],
  idx = 0;
function displayAlbum(filter) {
  shown = gallery.filter((o) => filter === 'all' || o.kind === filter);
  $$('.filters button').forEach((b) => b.setAttribute('aria-pressed', String(filter === b.dataset.kind)));
  $('#album').innerHTML = shown.map((o, i) => tile(o, i, 'album')).join('');
}
function album() {
  const types = {
    all: t('All', 'Alle'),
    photo: t('Photos', 'Fotos'),
    video: 'Videos',
    certificate: t('Certificates', 'Zertifikate'),
  };
  popup(
    t('Event & Lab Gallery', 'Galerie'),
    `<div class="row filters">${Object.entries(types)
      .map(
        ([val, name]) =>
          `<button data-kind="${val}">${name} ${gallery.filter((o) => val === 'all' || o.kind === val).length}</button>`,
      )
      .join('')}</div><div id="album" class="grid"></div>`,
  );
  displayAlbum('all');
  $$('.filters button').forEach((btn) => (btn.onclick = () => displayAlbum(btn.dataset.kind)));
}
function slide(delta) {
  idx = (idx + slides.length + delta) % slides.length;
  const o = slides[idx];
  $('#caption').textContent = o.caption;
  $('#counter').textContent = idx + 1 + ' / ' + slides.length;
  $('#slide').innerHTML =
    o.kind === 'video'
      ? `<video controls playsinline autoplay muted src="${esc(o.src)}" aria-label="${esc(o.caption)}"></video>`
      : `<a href="${esc(o.src)}" target="_blank" rel="noopener" aria-label="${t('Open full image', 'Bild in Originalgröße öffnen')}"><img src="${esc(o.src)}" alt="${esc(o.caption)}"></a>`;
  $('.switches').hidden = slides.length < 2;
}
function view(list, i = 0) {
  slides = list;
  idx = i;
  slide(0);
  if (!viewer.open) viewer.showModal();
}
$('#next').onclick = () => slide(1);
$('#prev').onclick = () => slide(-1);
viewer.addEventListener('close', () => $('#slide').replaceChildren());
details.addEventListener('close', () => body.replaceChildren());
function resumeDemo() {
  if (pausedByPage && !motion.matches && !viewer.open && !details.open && video.muted) {
    const rect = video.getBoundingClientRect();
    if (rect.top < innerHeight && rect.bottom > 0) {
      pausedByPage = false;
      video.play().catch(() => {});
    }
  }
}
for (const panel of [viewer, details]) panel.addEventListener('close', resumeDemo);
let swipe;
viewer.addEventListener(
  'touchstart',
  (e) => {
    swipe = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null;
  },
  { passive: true },
);
viewer.addEventListener('touchend', (e) => {
  if (!swipe || e.target.closest('video') || e.touches.length) return;
  const dx = e.changedTouches[0].clientX - swipe[0],
    dy = e.changedTouches[0].clientY - swipe[1];
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) slide(dx > 0 ? -1 : 1);
  swipe = null;
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#links').classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
  if (!viewer.open || e.target.tagName === 'VIDEO') return;
  if (e.key === 'ArrowLeft') slide(-1);
  if (e.key === 'ArrowRight') slide(1);
});
for (const modal of [details, viewer]) {
  modal.querySelector('.close').onclick = () => modal.close();
  modal.addEventListener('click', (e) => {
    if (e.target !== modal) return;
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      modal.close();
  });
}
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-open]');
  if (!btn) return;
  const [, kind, n] = btn.dataset.open.match(/^([a-z]+)(\d*)$/);
  const i = Number(n);
  if (!video.paused) {
    video.pause();
    pausedByPage = true;
  }
  switch (kind) {
    case 'resume':
      resume();
      break;
    case 'job': {
      const j = jobs[i];
      popup(
        j.title,
        `<div><h3>${j.company}</h3><p class="green">${j.location} · ${j.dates}</p></div>${ul(j.tasks)}${tags(i ? ['Process Simulate', 'CATIA', 'SolidWorks', 'AutoCAD'] : t(['Motor control', 'System validation', 'HIL'], ['Motorsteuerung', 'Systemvalidierung', 'HIL']))}`,
      );
      break;
    }
    case 'edu': {
      const [, name, desc] = school[i];
      if (!i) popup(t('Education', 'Ausbildung'), educationList());
      else
        popup(
          name,
          `<p>${desc}</p>${pic(galleryPath(school[i][0]), name)}<div class="row">${action('volunteer' + i, t('View certificates', 'Nachweise ansehen'))}</div>`,
        );
      break;
    }
    case 'volunteer':
      view(
        (i === 1 ? eventDocs : ['VOLKSFEST .jpg', 'BLOOD_DONATION.jpg']).map((name) =>
          galleryMedia({ name, category: 'certificate' }),
        ),
      );
      break;
    case 'award':
      view(
        awards.filter((a) => a[3]).map((a) => ({ src: awardPath(a), caption: a[0] + ' · ' + a[2] })),
        i,
      );
      break;
    case 'certs':
      popup(
        t('Courses & certificates', 'Kurse und Zertifikate'),
        courses
          .map(
            ([name, description, , files], j) =>
              `<div class="item"><div><h3>${name}</h3><p>${description}</p></div>${files ? action('cert' + j, t('View', 'Ansehen'), 'small') : ''}</div>`,
          )
          .join(''),
      );
      break;
    case 'cert':
      view(
        courses[i][3].map((name) => ({ src: '../assets/certs/' + name + '.jpg', caption: courses[i][0] })),
      );
      break;
    case 'project': {
      const p = projects[i];
      popup(
        p.name,
        `<button data-open="image${i}" aria-label="${esc(p.name)}"><img class="detail-pic" src="${projectPath(p)}" alt="${esc(p.alt)}"></button>${tags(p.tags)}<p>${p.summary}</p>${p.story.map((s) => `<p>${s}</p>`).join('')}<div class="row">${external(p.repo, t('View on GitHub', 'Auf GitHub ansehen'), 'solid')}${i === 4 ? action('demo', t('Watch demos', 'Videos ansehen'), 'small') : ''}</div>`,
      );
      break;
    }
    case 'image':
      view([{ src: projectPath(projects[i]), caption: projects[i].name }]);
      break;
    case 'demo':
      view(
        ['20250710_101351.mp4', '20250710_101739.mp4', 'WhatsApp Video 2026-08-28 at 20.33.09.mp4'].map(
          (name) => galleryMedia({ name }),
        ),
      );
      break;
    case 'skill':
      popup(skills[i][0], `<p>${skills[i][1]}.</p>`);
      break;
    case 'gallery':
      album();
      break;
    case 'highlight':
      view(highlights, i);
      break;
    case 'album':
      view(shown, i);
      break;
  }
});
