'use strict';
const slides = Array.from(document.querySelectorAll('.slide'));
const controls = document.querySelector('.deck-controls');
const before = document.getElementById('previous');
const after = document.getElementById('next');
const position = document.getElementById('position');
let current = 0;
function show(index, updateHash = true) {
  current = Math.max(0, Math.min(index, slides.length - 1));
  slides.forEach((slide, i) => { slide.hidden = i !== current; });
  before.disabled = current === 0;
  after.disabled = current === slides.length - 1;
  position.textContent = 'Slayt ' + (current + 1) + ' / ' + slides.length;
  if (updateHash) history.replaceState(null, '', '#' + slides[current].id);
}
function fromHash() {
  show(Math.max(0, slides.findIndex(slide => '#' + slide.id === location.hash)), false);
}
before.addEventListener('click', () => show(current - 1));
after.addEventListener('click', () => show(current + 1));
document.addEventListener('keydown', event => {
  if (event.metaKey || event.altKey || event.ctrlKey) return;
  const actions = {ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: slides.length - 1};
  if (Object.hasOwn(actions, event.key)) {
    event.preventDefault();
    show(actions[event.key]);
  }
});
window.addEventListener('hashchange', fromHash);
fromHash();
document.documentElement.classList.add('deck-ready');
controls.hidden = false;
