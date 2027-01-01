'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const desk = $('.desk'),
  main = $('main'),
  menu = $('.menu'),
  home = main.innerHTML;
const isPreviewFolder = /^\/preview(?:\/|$)/.test(location.pathname);
const root = isPreviewFolder ? '../' : './';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 800px)');
const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
const encode = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const link = (url, label, style = '') =>
  `<a href="${encode(url)}" class="${style}" ${url.startsWith('https:') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${encode(label)}</a>`;
const asset = (path) => root + path.split('/').map(encodeURIComponent).join('/');
const photo = (path, alt, style = '', loading = 'lazy') =>
  `<img src="${asset(path)}" alt="${encode(alt)}" loading="${loading}" style="${style}">`;
const win = (file, contents, cls = '') =>
  `<article class="window ${cls}"><div class="titlebar">${encode(file)}</div>${contents}</article>`;
const heading = (title, info) =>
  `<div class="page-head"><div class="wrap"><h1>${encode(title)}</h1><p class="subhead">${info}</p></div></div>`;
const page = (title, info, contents) =>
  heading(title, info) + `<section class="sheet checkers"><div class="wrap">${contents}</div></section>`;
const shortcuts = (items) =>
  `<div class="links">${items.map(([text, path]) => link(path, text)).join('')}</div>`;
const controls = (items, active, group) =>
  `<div class="filters ${items.length === 3 ? 'three' : ''}" role="group" aria-label="${group}">${items.map((item) => `<button type="button" data-filter="${encode(item)}" aria-pressed="${item === active}">${encode(item)}</button>`).join('')}</div>`;
let slide = null,
  enterObserver = null,
  currentPage = '',
  gallery = galleryBackup,
  visibleMedia = [],
  projectFilter = 'All',
  galleryFilter = 'All';
const projectCard = (p, featured = false) => {
  const route = '#project/' + p.slug;
  return win(
    p.slug + '-project.html',
    `<a href="${route}" class="shot" aria-label="Open ${encode(p.title)}" tabindex="-1">${photo(p.image, p.alt, p.slug === 'tool-wear' ? 'object-position:50% 56%' : '', featured ? 'eager' : 'lazy')}</a>
    <div class="inside"><h3>${encode(p.title)}</h3><p>${encode(p.summary)}</p>
    <div class="actions">${link(route, 'View project', 'button')}${featured ? '' : link(p.repo, 'GitHub repository')}</div></div>`,
    'reveal',
  );
};
function populateHome() {
  $('.rail').innerHTML = [0, 1, 2, 3].map((i) => projectCard(projects[i], true)).join('');
  $('.pile').innerHTML = notes
    .map(([file, name, body, img, slug, label, alt]) =>
      win(
        file,
        `<div class="shot">${photo(img, alt)}</div><div class="inside"><h3>${encode(name)}</h3><p>${encode(body)}</p>${link('#' + slug, label, 'button')}</div>`,
        'reveal',
      ),
    )
    .join('');
  const bringFront = (el) => {
    $$('.pile article').forEach((a) => a.classList.toggle('front', a === el));
  };
  $$('.pile article').forEach((el) => {
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') bringFront(el);
    });
    el.addEventListener('pointerdown', () => bringFront(el));
    el.addEventListener('focusin', () => bringFront(el));
    el.addEventListener('click', (e) => {
      if (
        !e.target.closest('a') &&
        getSelection().isCollapsed &&
        e.detail > 0 &&
        matchMedia('(hover:hover)').matches
      )
        $('a', el).click();
    });
  });
  $('.rail').addEventListener('focusin', (e) => {
    if (!slide || !e.target.matches(':focus-visible')) return;
    const card = e.target.closest('.window');
    const offset = card.getBoundingClientRect().left - slide.rail.getBoundingClientRect().left;
    desk.scrollTop = slide.start + slide.length * Math.min(1, offset / slide.dx);
    desk.scrollLeft = 0;
    updateScroll(true);
  });
}
function records(list) {
  return `<div class="records">${list
    .map(
      ([title, info, date, files, extra]) => `<div class="record">
    <div>${date ? `<p class="date">${encode(date)}</p>` : ''}<h3>${encode(title)}</h3><p>${encode(info)}</p></div>
    ${files ? `<button class="smallbtn" data-files="${files.join(',')}" aria-label="Preview ${encode(title)}">${files.length > 1 ? 'View both' : files[0].startsWith('award') ? 'View photo' : 'View certificate'}</button>` : ''}
    ${extra ? link(extra[1], extra[0], 'smallbtn') : ''}
  </div>`,
    )
    .join('')}</div>`;
}
function projectDetail(i) {
  const p = projects[i],
    next = projects[(i + 1) % projects.length];
  return page(
    p.title,
    link('#projects', 'All projects') + ' &nbsp; / &nbsp; ' + encode(p.category),
    win(
      p.slug + '-project.html',
      `<button class="photo" data-project="${i}" aria-label="Enlarge project image">${photo(p.image, p.alt, '', 'eager')}</button>
    <div class="inside"><h2>${encode(i === 7 ? 'Real-time location tracking for women’s safety' : p.name)}</h2>
    ${[p.summary, ...p.story].map((s) => `<p>${encode(s)}</p>`).join('')}
    <p class="strong">${encode(p.tags.join(' · '))}</p><div class="actions">${link(p.repo, 'View on GitHub', 'button')}${link('#project/' + next.slug, 'Next project')}</div></div>`,
      'article reveal',
    ),
  );
}
function projectList() {
  return projects
    .filter((p) => projectFilter === 'All' || projectFilter === p.category)
    .map((p) => projectCard(p))
    .join('');
}
function about() {
  return page(
    'About me',
    'Shreyas Shrimandhar Patil · Robotics &amp; Automation Engineer',
    win(
      'shreyas.jpg',
      `<div class="identity"><div class="portrait">${photo('profile.jpg', 'Shreyas Patil', '', 'eager')}</div><div class="inside">
    <h3>Hello, I’m Shreyas.</h3><p>I work at Girnar Precision Technologies in Belagavi, India. I build and test systems that control where a mechanism points, both horizontally and vertically.</p>
    <p>I’m interested in how a mathematical model turns into a robot that moves reliably. I’ve explored that question through industrial simulations, 3D-printed mechanisms and machine vision.</p>
    <div class="actions">${link('#experience', 'My experience', 'button')}${link('#contact', 'Get in touch')}</div></div></div>`,
      'reveal',
    ) +
      `<h2 id="education">Education</h2>` +
      win('education.txt', records(education), 'reveal') +
      `<h2 id="skills">Technical skills</h2>` +
      win('toolbox.txt', records(skills), 'reveal') +
      `<h2>Beyond the lab</h2>` +
      shortcuts([
        ['Awards', '#awards'],
        ['Courses', '#certifications'],
        ['Gallery', '#gallery'],
        ['Contact', '#contact'],
      ]),
  );
}
function experience() {
  return page(
    'Experience',
    'Industrial robot simulation and precision motor control.',
    jobs
      .map((j) =>
        win(
          j.file,
          `<div class="inside"><h3>${j.title}</h3><p class="strong">${j.company}<br>${j.location} · ${j.dates}</p>
   <ul>${j.tasks.map((t) => `<li>${encode(t)}</li>`).join('')}</ul></div>`,
          'reveal',
        ),
      )
      .join('') +
      `<h2>My background</h2>` +
      shortcuts([
        ['Education', '#education'],
        ['Projects', '#projects'],
        ['Skills', '#skills'],
        ['Awards', '#awards'],
      ]),
  );
}
function recognition() {
  return page(
    'Awards',
    'Robotics competitions, engineering showcases and technical presentations.',
    win('awards.txt', records(awards), 'reveal') +
      `<h2 id="certifications">Certifications and courses</h2>` +
      win('training.txt', records(courses), 'reveal') +
      `<h2>More to explore</h2>` +
      shortcuts([
        ['Gallery', '#gallery'],
        ['Projects', '#projects'],
        ['Skills', '#skills'],
        ['Contact', '#contact'],
      ]),
  );
}
function contact() {
  return page(
    'Contact',
    'I’m based in Belagavi, India.',
    win(
      'contact.txt',
      `<div class="inside">
    <h3>Let’s talk robotics.</h3>
    <p>For project collaborations, research or engineering opportunities, send me an email.</p>
    ${link('mailto:' + email, email, 'mail')}
    <div class="actions"><button id="copy" class="button">Copy email</button><span id="feedback" role="status"></span></div>
    </div>`,
      'reveal',
    ) +
      `<div class="contact-links"><h2>Find me</h2>${shortcuts(socials)}</div>
    <h2>Languages</h2>` +
      win(
        'languages.txt',
        '<div class="inside">English, Marathi, Hindi, Kannada and basic German</div>',
      ),
  );
}
function galleryPage() {
  return page(
    'Gallery',
    'Engineering events, lab work and volunteering.',
    win(
      'leadership.txt',
      `<div class="record"><div><h3>Department vice president</h3><p>Automation &amp; Robotics, Sharad Institute of Technology</p></div></div>
     <div class="record"><div><h3>Lead event organiser</h3><p>Impetus and Innovation</p></div><button class="smallbtn" data-group="events">View certificates</button></div>
     <div class="record"><div><h3>Community volunteering</h3><p>Blood donation and tree planting</p></div><button class="smallbtn" data-group="community">View certificate</button></div>`,
      'leadership reveal',
    ) +
      controls(['All', 'Photos', 'Videos', 'Certificates'], galleryFilter, 'Gallery filters') +
      `<div class="media-grid"></div>`,
  );
}
const isVideo = (name) => /\.(mp4|webm|ogg)$/i.test(name);
function mediaItem(item, i) {
  const { name, category } = item,
    video = isVideo(name),
    cert = category === 'certificate';
  const label = cert
    ? name
        .replace(/\.\w+$/, '')
        .replace('CERTIFICATIONS_OF_PATICIPATE', 'Participation certificate')
        .replace(/[-_]/g, ' ')
    : video
      ? 'Event or lab video ' + (i + 1)
      : 'Event or lab photo ' + (i + 1);
  const prefix =
    name === '20250709_222022.gif' && !isPreviewFolder && location.hostname !== 'shreyas1305.github.io'
      ? 'https://shreyas1305.github.io/'
      : root;
  return {
    name,
    url: prefix + 'assets/gallery/' + encodeURIComponent(name),
    video,
    label,
    type: cert ? 'Certificates' : video ? 'Videos' : 'Photos',
  };
}
function renderMedia() {
  if (!$('.media-grid')) return;
  visibleMedia = gallery
    .map(mediaItem)
    .filter((m) => galleryFilter === 'All' || galleryFilter === m.type);
  $('.media-grid').innerHTML = visibleMedia
    .map(
      (m, i) =>
        `<button type="button" data-item="${i}" aria-label="View ${encode(m.label)}" class="window ${m.type === 'Certificates' ? 'paper' : ''}">${m.video ? `<video src="${encode(m.url)}#t=0.1" playsinline muted preload="metadata"></video><span>Play video</span>` : `<img loading="lazy" src="${encode(m.url)}" alt="${encode(m.label)}">`}</button>`,
    )
    .join('');
}
async function syncMedia() {
  try {
    const result = await fetch(asset('assets/gallery/manifest.json'), { cache: 'no-cache' });
    if (!result.ok) return;
    const data = await result.json();
    const fresh = data.items.filter(
      (i) =>
        i && typeof i.name === 'string' && /^[^/\\]+\.(jpe?g|webp|png|gif|mp4|webm|ogg)$/i.test(i.name),
    );
    if (
      JSON.stringify(fresh.map((i) => [i.name, i.category])) !==
      JSON.stringify(gallery.map((i) => [i.name, i.category]))
    ) {
      gallery = fresh;
      renderMedia();
    }
  } catch {
    /* The bundled list also works when offline. */
  }
}

/* Home animation. Only pin the horizontal row if every project fits vertically. */
let anim = 0,
  eyeFrame = 0;
const eye = { x: 0, y: 0, tx: 0, ty: 0 };
function look() {
  eyeFrame = 0;
  const pupil = $('#pupil');
  if (!pupil) return;
  eye.x += (eye.tx - eye.x) * 0.21;
  eye.y += (eye.ty - eye.y) * 0.21;
  pupil.setAttribute('transform', `translate(${eye.x} ${eye.y})`);
  if (Math.hypot(eye.tx - eye.x, eye.ty - eye.y) > 0.025) eyeFrame = requestAnimationFrame(look);
}
function trackEye(e) {
  const face = $('.mascot');
  if (!face || reduced.matches) return;
  const b = face.getBoundingClientRect();
  if (b.bottom < 0) return;
  const x = ((e.clientX - innerWidth / 2) / innerWidth) * 32,
    y = ((e.clientY - innerHeight / 2) / innerHeight) * 32;
  const f = Math.max(1, Math.hypot(x, y) / 19);
  eye.tx = x / f;
  eye.ty = y / f;
  if (!eyeFrame) eyeFrame = requestAnimationFrame(look);
}
window.addEventListener('pointermove', trackEye, { passive: true });
window.addEventListener('pointerdown', trackEye, { passive: true });
document.documentElement.addEventListener('pointerleave', () => {
  eye.tx = eye.ty = 0;
  if (!eyeFrame) eyeFrame = requestAnimationFrame(look);
});
function reveal() {
  enterObserver?.disconnect();
  enterObserver = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          e.target.classList.add('show');
          enterObserver.unobserve(e.target);
        }
    },
    { root: desk, rootMargin: '0px 0px 0px 0px', threshold: 0.025 },
  );
  $$('.reveal:not(.show)').forEach((el) => {
    const i = Array.from(el.parentElement.children).indexOf(el);
    el.style.setProperty('--stagger', Math.min(3, i) * 0.085 + 's');
    enterObserver.observe(el);
  });
}
let overflow = 0,
  thumbTravel = 0;
const thumb = $('.thumb'),
  track = $('.track');
function layout() {
  const rail = $('.rail');
  slide = null;
  if (rail) {
    const band = $('.showcase'),
      pin = $('.pin');
    band.classList.remove('flow', 'pinned');
    rail.style.transform = '';
    const pause = parseFloat(getComputedStyle(band).getPropertyValue('--pause'));
    const distance = rail.offsetWidth - pin.clientWidth;
    if (
      !mobile.matches &&
      !reduced.matches &&
      distance > 0 &&
      pin.offsetHeight + pause + 20 <= desk.clientHeight
    ) {
      const length = distance * 0.79;
      band.style.setProperty('--travel', length + 'px');
      band.style.setProperty('--panel', pin.offsetHeight + 'px');
      band.classList.add('pinned');
      const start =
        band.getBoundingClientRect().top -
        desk.getBoundingClientRect().top +
        desk.scrollTop +
        parseFloat(getComputedStyle(band).paddingTop) -
        pause;
      slide = { rail, dx: distance, start, length, x: 0, target: 0 };
    } else band.classList.add('flow');
  }
  overflow = desk.scrollHeight - desk.clientHeight;
  thumbTravel =
    track.clientHeight - thumb.offsetHeight + parseFloat(getComputedStyle(thumb).borderTopWidth) * 2;
  thumb.hidden = overflow <= 0;
  updateScroll(true);
}
function glide() {
  anim = 0;
  if (!slide) return;
  slide.x += (slide.target - slide.x) * 0.17;
  if (Math.abs(slide.x - slide.target) < 0.2) slide.x = slide.target;
  slide.rail.style.transform = `translate3d(${-slide.x}px,0,0)`;
  if (slide.x !== slide.target) anim = requestAnimationFrame(glide);
}
function updateScroll(instant = false) {
  thumb.style.transform = `translateY(${clamp(desk.scrollTop / Math.max(1, overflow), 0, 1) * thumbTravel}px)`;
  if (!slide) return;
  slide.target = slide.dx * clamp((desk.scrollTop - slide.start) / slide.length, 0, 1);
  if (instant) {
    slide.x = slide.target;
    cancelAnimationFrame(anim);
    glide();
  } else if (!anim && slide.x !== slide.target) anim = requestAnimationFrame(glide);
}
desk.addEventListener('scroll', () => updateScroll(), { passive: true });
desk.addEventListener(
  'wheel',
  (e) => {
    if (!slide || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.ctrlKey) return;
    if (desk.scrollTop >= slide.start - 60 && desk.scrollTop <= slide.start + slide.length + 60) {
      e.preventDefault();
      desk.scrollTop += e.deltaX * 0.79;
    }
  },
  { passive: false },
);
let grabbing = null;
track.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || !overflow) return;
  if (e.target !== thumb) {
    desk.scrollTop =
      ((e.clientY - track.getBoundingClientRect().top - thumb.clientHeight / 2) / thumbTravel) *
      overflow;
  }
  grabbing = { y: e.clientY, scroll: desk.scrollTop };
  track.setPointerCapture(e.pointerId);
});
track.addEventListener('pointermove', (e) => {
  if (grabbing) desk.scrollTop = grabbing.scroll + ((e.clientY - grabbing.y) * overflow) / thumbTravel;
});
track.addEventListener('lostpointercapture', () => (grabbing = null));
track.addEventListener('wheel', (e) => (desk.scrollTop += e.deltaY), { passive: true });
window.addEventListener('resize', layout);
reduced.addEventListener('change', layout);
new ResizeObserver(() => {
  if (overflow !== desk.scrollHeight - desk.clientHeight) layout();
}).observe(main);

/* Navigation and back/forward scroll restoration */
const menuButton = $('.menu-button'),
  find = $('#find'),
  social = $('#social');
function closeMenus() {
  menu.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
  social.hidden = true;
  find.setAttribute('aria-expanded', 'false');
}
menuButton.onclick = () => {
  const opening = !menu.classList.contains('open');
  closeMenus();
  if (opening) {
    menu.classList.add('open');
    menuButton.setAttribute('aria-label', 'Close menu');
    menuButton.setAttribute('aria-expanded', 'true');
  }
};
find.onclick = () => {
  social.hidden = !social.hidden;
  find.setAttribute('aria-expanded', String(!social.hidden));
};
document.addEventListener('pointerdown', (e) => {
  if (!menu.contains(e.target)) closeMenus();
  else if (!e.target.closest('.dropdown')) {
    social.hidden = true;
    find.setAttribute('aria-expanded', 'false');
  }
});
document.addEventListener('focusin', (e) => {
  if (!menu.contains(e.target)) closeMenus();
});
function locate(section, smooth = false) {
  const target = document.getElementById(section);
  if (!target) return;
  const top =
    section === 'featured' && slide
      ? slide.start
      : desk.scrollTop + target.getBoundingClientRect().top - desk.getBoundingClientRect().top - 32;
  desk.scrollTo({ top, behavior: smooth && !reduced.matches ? 'smooth' : 'instant' });
  if (!smooth) updateScroll(true);
  if (smooth) {
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
}
const routes = {
  education: 'about',
  skills: 'about',
  certifications: 'awards',
  achievements: 'awards',
  featured: 'home',
  experience: 'experience',
  about: 'about',
  gallery: 'gallery',
  contact: 'contact',
  projects: 'projects',
  awards: 'awards',
  home: 'home',
};
const titles = {
  home: 'Robotics & Automation Engineer',
  about: 'About',
  experience: 'Experience',
  gallery: 'Gallery',
  contact: 'Contact',
  projects: 'Projects',
  awards: 'Awards and certifications',
};
function route(hash, restoring = false) {
  closeMenus();
  const key = hash.slice(1) || 'home';
  const idx = projects.findIndex((p) => key === 'project/' + p.slug);
  const name = idx >= 0 ? 'project' : Object.hasOwn(routes, key) ? routes[key] : 'home';
  const alreadyHere = currentPage === name && name !== 'project';
  if (!alreadyHere) {
    if (name === 'home') {
      if (currentPage) main.innerHTML = home;
      populateHome();
    } else if (name === 'projects')
      main.innerHTML = page(
        'Projects',
        'Eight builds and simulations in robotics, machine vision and embedded control.',
        controls(['All', 'Simulation', 'Hardware', 'Vision & AI'], projectFilter, 'Project filters') +
          '<div class="listing">' +
          projectList() +
          '</div>',
      );
    else if (name === 'project') main.innerHTML = projectDetail(idx);
    else if (name === 'about') main.innerHTML = about();
    else if (name === 'experience') main.innerHTML = experience();
    else if (name === 'contact') main.innerHTML = contact();
    else if (name === 'awards') main.innerHTML = recognition();
    else if (name === 'gallery') {
      main.innerHTML = galleryPage();
      renderMedia();
      syncMedia();
    }
    currentPage = name;
    document.title = 'Shreyas Patil | ' + (idx >= 0 ? projects[idx].title : titles[name]);
    $$('#nav>a').forEach((a) => {
      if (a.hash === '#' + (name === 'project' ? 'projects' : name))
        a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    reveal();
    layout();
  }
  if (restoring && typeof history.state?.scroll === 'number') {
    desk.scrollTo({ top: history.state.scroll, behavior: 'instant' });
    updateScroll(true);
  } else if (['featured', 'skills', 'education', 'certifications'].includes(key))
    locate(key, alreadyHere);
  else {
    desk.scrollTo({ top: 0, behavior: alreadyHere && !reduced.matches ? 'smooth' : 'instant' });
    updateScroll(true);
  }
  if (!(alreadyHere && document.getElementById(key.split('/')[0]) && key !== 'home'))
    main.focus({ preventScroll: true });
}
history.scrollRestoration = 'manual';
document.addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a || e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
  if (a.getAttribute('href')[0] !== '#') {
    closeMenus();
    return;
  }
  e.preventDefault();
  if (a.hash === '#content') {
    main.focus({ preventScroll: true });
    return;
  }
  if (a.hash !== location.hash) {
    history.replaceState({ scroll: desk.scrollTop }, '');
    history.pushState({}, '', a.hash);
  }
  route(a.hash);
});
window.addEventListener('popstate', () => {
  if (viewer.open) viewer.close();
  route(location.hash, true);
});
main.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.filter) {
    $$('.filters button').forEach((btn) => btn.setAttribute('aria-pressed', String(b === btn)));
    if (currentPage === 'projects') {
      projectFilter = d.filter;
      $('.listing').innerHTML = projectList();
      reveal();
    } else {
      galleryFilter = d.filter;
      renderMedia();
    }
    layout();
  } else if (d.files) {
    const title = $('h3', b.closest('.record')).textContent;
    const files = d.files.split(',');
    openViewer(
      files.map((filename, i) => ({
        label: files.length > 1 ? ['EPLAN Professional V8', 'PLC SCADA'][i] : title,
        url: asset(`assets/${filename.startsWith('cert') ? 'certs' : 'awards'}/${filename}.jpg`),
      })),
    );
  } else if (d.project !== undefined) {
    const p = projects[d.project];
    openViewer([{ url: asset(p.image), label: p.title }]);
  } else if (d.item !== undefined) openViewer(visibleMedia, Number(d.item));
  else if (d.group) {
    const files =
      d.group === 'events'
        ? [
            'IMPETUS 2K23.jpg',
            'IMPETUS 2K24.jpg',
            'INNOVATION 2K25.jpg',
            'PLACE_MASTER.jpg',
            'VOLKSFEST .jpg',
          ]
        : ['BLOOD_DONATION.jpg'];
    const items = files
      .map((name) => gallery.find((t) => t.name === name))
      .filter(Boolean)
      .map(mediaItem);
    if (items.length) openViewer(items);
    else b.textContent = 'No files available';
  } else if (b.id === 'copy') {
    try {
      await navigator.clipboard.writeText(email);
      $('#feedback').textContent = 'Email copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('.mail'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      $('#feedback').textContent = 'Email selected. Use Copy to save it.';
    }
  }
});

/* Full-resolution media viewer */
const viewer = $('#viewer'),
  stage = $('.stage');
let sequence = [],
  itemIndex = 0,
  zoom = 1,
  pan = null;
function magnify(value) {
  const image = $('img', stage);
  if (!image) return;
  const w = stage.clientWidth,
    h = stage.clientHeight,
    x = (stage.scrollLeft + w / 2) / zoom,
    y = (stage.scrollTop + h / 2) / zoom;
  zoom = clamp(value, 1, 5);
  image.style.width = image.style.height = zoom * 100 + '%';
  image.classList.toggle('zoomed', zoom !== 1);
  stage.scrollLeft = zoom * x - w / 2;
  stage.scrollTop = zoom * y - h / 2;
  $('#fit').textContent = Math.round(zoom * 100) + '%';
  $('#out').disabled = zoom <= 1;
  $('#in').disabled = zoom >= 5;
}
function displayItem(delta = 0) {
  itemIndex = (itemIndex + sequence.length + delta) % sequence.length;
  const item = sequence[itemIndex];
  $('#viewname').textContent = item.label;
  $('#counter').textContent = itemIndex + 1 + ' / ' + sequence.length;
  for (const el of $$('#counter,#prev,#next')) el.hidden = sequence.length === 1;
  $('.zoom').hidden = !!item.video;
  const el = document.createElement(item.video ? 'video' : 'img');
  if (item.video) {
    el.controls = true;
    el.playsInline = true;
    el.autoplay = true;
    el.muted = true;
  } else {
    el.alt = item.label;
    el.draggable = false;
  }
  el.onerror = () => {
    if (stage.contains(el)) {
      stage.innerHTML = '<p style="margin:auto">' + link(item.url, 'Open original file') + '</p>';
      $('.zoom').hidden = true;
    }
  };
  el.src = item.url;
  stage.replaceChildren(el);
  stage.scrollTop = stage.scrollLeft = 0;
  zoom = 1;
  magnify(1);
}
function openViewer(items, index = 0) {
  sequence = items;
  itemIndex = index;
  viewer.showModal();
  displayItem();
}
$('#prev').onclick = () => displayItem(-1);
$('#next').onclick = () => displayItem(1);
$('#close').onclick = () => viewer.close();
$('#in').onclick = () => magnify(zoom + 0.5);
$('#out').onclick = () => magnify(zoom - 0.5);
$('#fit').onclick = () => magnify(1);
viewer.addEventListener('close', () => {
  stage.replaceChildren();
  sequence = [];
});
viewer.addEventListener('click', (e) => {
  if (e.target === viewer) viewer.close();
});
stage.addEventListener('pointerdown', (e) => {
  if (e.target.tagName !== 'IMG') return;
  pan = { x: e.clientX, y: e.clientY, left: stage.scrollLeft, top: stage.scrollTop };
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove', (e) => {
  if (!pan || zoom === 1) return;
  stage.scrollTo(pan.left + pan.x - e.clientX, pan.top + pan.y - e.clientY);
});
stage.addEventListener('pointerup', (e) => {
  if (!pan) return;
  if (Math.abs(e.clientX - pan.x) < 5 && Math.abs(e.clientY - pan.y) < 5) magnify(zoom === 1 ? 2 : 1);
  else if (zoom === 1 && Math.abs(e.clientX - pan.x) > 65 && sequence.length > 1)
    displayItem(e.clientX > pan.x ? -1 : 1);
  pan = null;
});
stage.addEventListener('lostpointercapture', () => (pan = null));
stage.addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      magnify(zoom - Math.sign(e.deltaY) * 0.25);
    }
  },
  { passive: false },
);
document.addEventListener('keydown', (e) => {
  if (viewer.open) {
    if (e.target.tagName === 'VIDEO') return;
    if (e.key === 'ArrowRight' && sequence.length > 1) displayItem(1);
    if (e.key === 'ArrowLeft' && sequence.length > 1) displayItem(-1);
    if (!e.ctrlKey && !e.metaKey && ['+', '=', '-', '0'].includes(e.key))
      magnify(e.key === '0' ? 1 : zoom + (e.key === '-' ? -0.5 : 0.5));
  } else if (e.key === 'Escape') {
    if (!social.hidden) {
      social.hidden = true;
      find.setAttribute('aria-expanded', 'false');
      find.focus();
    } else if (menu.classList.contains('open')) {
      closeMenus();
      menuButton.focus();
    }
  }
});
main.addEventListener(
  'error',
  (e) => {
    const el = e.target;
    if (!el.matches('.media-grid img,.media-grid video')) return;
    const item = visibleMedia[el.parentElement.dataset.item];
    if (!item) return;
    const caption = document.createElement('span');
    caption.textContent = item.video ? 'Open video' : item.label;
    el.parentElement.replaceChildren(caption);
  },
  true,
);
route(location.hash);
document.fonts.ready.then(() => {
  layout();
  if (['#featured', '#education', '#skills', '#certifications'].includes(location.hash))
    locate(location.hash.substring(1));
});
