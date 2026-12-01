import { continueRender, delayRender, staticFile } from 'remotion';

let loaded = false;
let loadingPromise: Promise<void> | null = null;

export function useOpusFonts(): void {
  if (loaded) return;
  if (!loadingPromise) {
    const handle = delayRender('Loading bundled Inter & JetBrains Mono fonts');
    loadingPromise = Promise.all([
      new FontFace('Inter', `url('${staticFile('fonts/Inter.ttf')}')`, {
        weight: '100 900',
        style: 'normal',
      }).load(),
      new FontFace('JetBrains Mono', `url('${staticFile('fonts/JetBrainsMono.ttf')}')`, {
        weight: '100 800',
        style: 'normal',
      }).load(),
    ])
      .then((faces) => {
        for (const f of faces) {
          document.fonts.add(f);
        }
        loaded = true;
        continueRender(handle);
      })
      .catch((err) => {
        console.error('Font load failed:', err);
        loaded = true;
        continueRender(handle);
      });
  }
}
