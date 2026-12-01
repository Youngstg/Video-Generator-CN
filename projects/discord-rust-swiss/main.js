import { renderFilm, initFilm, DUR } from './film.js';

const cv = document.getElementById('c');
const g = cv.getContext('2d');

window.DUR = DUR;

async function bootstrap() {
  try {
    await Promise.all([
      document.fonts.load('300 40px "Archivo"'),
      document.fonts.load('400 40px "Archivo"'),
      document.fonts.load('600 40px "Archivo"'),
      document.fonts.load('700 40px "Archivo"'),
      document.fonts.load('800 40px "Archivo"'),
      document.fonts.load('900 40px "Archivo"'),
      document.fonts.load('400 24px "Inter"'),
      document.fonts.load('600 24px "Inter"'),
      document.fonts.load('700 24px "Inter"'),
      document.fonts.load('500 20px "JetBrains Mono"'),
      document.fonts.load('700 20px "JetBrains Mono"')
    ]);
  } catch (err) {
    console.warn('Font loading fallback:', err);
  }

  await initFilm();

  window.render = (t) => {
    renderFilm(g, t);
  };

  window.READY = true;
  console.log('Discord Rust Swiss Motion Graphics engine ready.');
}

bootstrap();
