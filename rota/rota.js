'use strict';

// The href remains a normal in-page link when JavaScript is unavailable.
function mountTabs(id, attribute, label, orientation, { initial = 0, onSelect } = {}) {
  const list = document.getElementById(id);
  const links = Array.from(list.querySelectorAll('a'));
  const panels = links.map(link => document.getElementById(link.dataset[attribute]));
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', label);
  list.setAttribute('aria-orientation', orientation);

  function select(index, moveFocus = false, source = 'visitor') {
    links.forEach((link, i) => {
      link.tabIndex = i === index ? 0 : -1;
      link.setAttribute('aria-selected', String(i === index));
      panels[i].hidden = i !== index;
    });
    if (onSelect) onSelect(index, panels[index], source);
    if (moveFocus) links[index].focus();
  }
  links.forEach((link, index) => {
    const panel = panels[index];
    link.id = 'sekme-' + panel.id;
    link.setAttribute('role', 'tab');
    link.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', link.id);
    panel.tabIndex = 0;
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(index);
    });
    link.addEventListener('keydown', event => {
      const n = links.length;
      const next = {ArrowRight:(index + 1) % n, ArrowLeft:(index + n - 1) % n, Home:0, End:n - 1};
      if (orientation === 'vertical') {
        next.ArrowDown = (index + 1) % n;
        next.ArrowUp = (index + n - 1) % n;
      }
      if (event.key === ' ') {
        event.preventDefault();
        select(index);
      } else if (Object.hasOwn(next, event.key)) {
        event.preventDefault();
        select(next[event.key], true);
      }
    });
  });
  function selectFromHash(alignToRecord = false) {
    const target = panels.findIndex(panel => '#' + panel.id === location.hash);
    if (target < 0) return;
    select(target, false, 'link');
    if (alignToRecord) panels[target].scrollIntoView({ block: 'start' });
  }
  select(initial, false, 'initial');
  selectFromHash();
  window.addEventListener('hashchange', () => selectFromHash(true));
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash && link.hash === location.hash) selectFromHash(true);
  });
  return { select, count: panels.length };
}

const hero = document.getElementById('akis');
const tour = document.getElementById('tour-toggle');
const tourLabel = tour.querySelector('span');
const tourStatus = document.getElementById('tour-status');
let timer = null;
let currentStage = 1;
let hasPaused = false;
const stageDelay = 3600;

function stopTour(resumeFromHere = false) {
  window.clearTimeout(timer);
  timer = null;
  hasPaused = resumeFromHere;
  tour.setAttribute('aria-pressed', 'false');
  tourLabel.textContent = resumeFromHere ? 'Devam et' : 'Akışı oynat';
}

const flow = mountTabs('flow-choices', 'step', 'Örnek bloğun üretim aşamaları', 'horizontal', {
  initial: 1,
  onSelect(index, panel, source) {
    currentStage = index;
    if (source !== 'tour') stopTour();
    tourStatus.textContent = source === 'tour' ? panel.querySelector('h2').textContent : '';
  }
});

function playNext() {
  flow.select(currentStage + 1, false, 'tour');
  if (currentStage === flow.count - 1) {
    stopTour();
    return;
  }
  timer = window.setTimeout(playNext, stageDelay);
}

tour.hidden = false;
tour.addEventListener('click', () => {
  if (timer !== null) {
    return stopTour(true);
  }
  if (!hasPaused || currentStage === flow.count - 1) flow.select(0, false, 'tour');
  hasPaused = false;
  tour.setAttribute('aria-pressed', 'true');
  tourLabel.textContent = 'Duraklat';
  timer = window.setTimeout(playNext, stageDelay);
});
function pauseIfPlaying() { if (timer !== null) stopTour(true); }
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseIfPlaying(); });
window.addEventListener('pagehide', pauseIfPlaying);
if ('IntersectionObserver' in window) {
  const visibility = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) pauseIfPlaying(); });
  visibility.observe(hero);
}

const twin = document.querySelector('.twin-layout');
mountTabs('twin-points', 'place', 'Örnek fabrika alanları', 'horizontal', {
  onSelect(index, panel) { twin.dataset.place = panel.id; }
});
mountTabs('screen-tabs', 'screen', 'ROTA uygulama ekranları', 'horizontal');
mountTabs('compare-tabs', 'case', 'Karşılaştırılacak üretim işi', 'horizontal');

const mobile = window.matchMedia('(max-width: 720px)');
const menu = document.querySelector('.menu-toggle');
const navigation = document.getElementById('site-nav');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  menu.textContent = 'Menü';
  navigation.classList.remove('open');
}
function configureMenu() {
  menu.hidden = !mobile.matches;
  closeMenu();
}

const sections = Array.from(navigation.querySelectorAll('a[href^="#"]'), link => ({
  link, section: document.getElementById(link.hash.slice(1))
}));
const mast = document.querySelector('.mast');
let scrollFrame = 0;
function markCurrentSection() {
  scrollFrame = 0;
  const readingLine = mast.offsetHeight + window.innerHeight * .18;
  for (const { link, section } of sections) {
    const rect = section.getBoundingClientRect();
    if (rect.top <= readingLine && rect.bottom > readingLine) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
function queueSectionMark() {
  if (!scrollFrame) scrollFrame = window.requestAnimationFrame(markCurrentSection);
}
window.addEventListener('scroll', queueSectionMark, { passive: true });
window.addEventListener('resize', queueSectionMark);
window.addEventListener('pageshow', queueSectionMark);
queueSectionMark();

menu.addEventListener('click', () => {
  if (menu.getAttribute('aria-expanded') === 'true') return closeMenu();
  menu.setAttribute('aria-expanded', 'true');
  menu.textContent = 'Kapat';
  navigation.classList.add('open');
});
mast.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
mobile.addEventListener('change', configureMenu);
configureMenu();
document.documentElement.classList.add('enhanced');

const lightbox = document.getElementById('lightbox');
if (typeof lightbox.showModal === 'function') {
  const photo = document.getElementById('lightbox-image');
  let opener;
  document.querySelectorAll('[data-zoom]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      document.getElementById('lightbox-title').textContent = link.dataset.zoom;
      photo.src = link.href;
      photo.alt = link.closest('figure').querySelector('img').alt;
      lightbox.showModal();
      photo.parentElement.scrollLeft = 0;
      photo.parentElement.scrollTop = 0;
    });
  });
  lightbox.addEventListener('click', event => {
    if (event.target !== lightbox) return;
    const rect = lightbox.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) lightbox.close();
  });
  lightbox.addEventListener('close', () => { if (opener) opener.focus(); });
}
