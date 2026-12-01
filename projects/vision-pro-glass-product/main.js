import { renderFilm, initFilm, DUR } from './film.js';

const c3d = document.getElementById('c3d');
const cov = document.getElementById('cov');
const g2d = cov.getContext('2d');

window.DUR = DUR;

async function bootstrap() {
  try {
    await Promise.all([
      document.fonts.load('200 40px "Inter Tight"'),
      document.fonts.load('300 40px "Inter Tight"'),
      document.fonts.load('400 40px "Inter Tight"'),
      document.fonts.load('600 40px "Inter Tight"'),
      document.fonts.load('700 40px "Inter Tight"'),
      document.fonts.load('800 40px "Inter Tight"'),
      document.fonts.load('900 40px "Inter Tight"'),
      document.fonts.load('400 24px "Inter"'),
      document.fonts.load('600 24px "Inter"'),
      document.fonts.load('500 20px "JetBrains Mono"'),
      document.fonts.load('700 20px "JetBrains Mono"')
    ]);
  } catch (err) {
    console.warn('Font loading fallback:', err);
  }

  await initFilm(c3d, cov, g2d);

  window.render = (t) => {
    renderFilm(t);
  };

  window.READY = true;
  console.log('Apple Vision Pro Glass Product Render engine ready.');
}

bootstrap();
