import { renderFilm, initFilm, DUR } from './film.js';

const cv = document.getElementById('c');
const g = cv.getContext('2d');

await Promise.all([
  document.fonts.load('400 40px Archivo'),
  document.fonts.load('600 40px Archivo'),
  document.fonts.load('800 40px Archivo'),
  document.fonts.load('900 40px Archivo'),
  document.fonts.load('500 40px Inter'),
  document.fonts.load('700 40px Inter'),
  document.fonts.load('500 20px "JetBrains Mono"')
]);

await initFilm();

window.DUR = 60.0;
window.render = t => renderFilm(g, t);
window.READY = true;
