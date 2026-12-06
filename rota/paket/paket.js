'use strict';

const steps = Array.from(document.querySelectorAll('.trace-index a'));
const records = steps.map(link => document.getElementById(link.hash.slice(1)));
const filter = document.getElementById('durum');
const rows = Array.from(document.querySelectorAll('.ledger tbody tr'));

function showRecord(moveFocus) {
  const index = Math.max(0, steps.findIndex(link => link.hash === location.hash));
  if (index === 0) {
    filter.value = '';
    filterPackages();
  }
  steps.forEach((link, i) => {
    records[i].hidden = i !== index;
    if (i === index) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  });
  if (moveFocus) {
    records[index].querySelector('h2').focus({preventScroll: true});
    records[index].scrollIntoView({block: 'start', behavior: 'instant'});
  }
}

function filterPackages() {
  let count = 0;
  for (const row of rows) {
    row.hidden = Boolean(filter.value && row.dataset.status !== filter.value);
    if (!row.hidden) count++;
  }
  document.getElementById('sonuc-sayisi').textContent = count + ' paket';
}

filter.closest('.ledger-filter').hidden = false;
filter.addEventListener('change', filterPackages);
filterPackages();
showRecord(steps.some(link => link.hash === location.hash));
window.addEventListener('hashchange', () => {
  if (location.hash !== '#icerik') showRecord(true);
});
