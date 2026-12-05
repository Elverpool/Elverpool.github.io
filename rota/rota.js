'use strict';

// All sample records and images are local, read-only material.
function mountTabs(id, attribute, label, orientation) {
  const list = document.getElementById(id);
  const links = Array.from(list.querySelectorAll('a'));
  const panels = links.map(link => document.getElementById(link.dataset[attribute]));
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', label);
  list.setAttribute('aria-orientation', orientation);

  function select(index, moveFocus = false) {
    links.forEach((link, i) => {
      link.tabIndex = i === index ? 0 : -1;
      link.setAttribute('aria-selected', String(i === index));
      panels[i].hidden = i !== index;
    });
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
  function selectFromHash() {
    const target = panels.findIndex(panel => '#' + panel.id === location.hash);
    if (target >= 0) select(target);
  }
  select(0);
  selectFromHash();
  window.addEventListener('hashchange', selectFromHash);
}

mountTabs('flow-choices', 'step', 'Örnek paketin kayıtları', 'vertical');
mountTabs('twin-points', 'place', 'Örnek fabrika alanları', 'horizontal');
mountTabs('screen-tabs', 'screen', 'ROTA uygulama ekranları', 'horizontal');

const mobile = window.matchMedia('(max-width: 680px)');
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
menu.addEventListener('click', () => {
  if (menu.getAttribute('aria-expanded') === 'true') return closeMenu();
  menu.setAttribute('aria-expanded', 'true');
  menu.textContent = 'Kapat';
  navigation.classList.add('open');
});
document.querySelector('.mast').addEventListener('click', event => {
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
