// main.js — Dark Tech Keynote Entrypoint for network-net-merge
import * as TL from './timeline.js';
import { render, initFilm } from './film.js';

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const Q = new URLSearchParams(location.search);

await initFilm();
await document.fonts.ready;

window.DUR = TL.DUR;
window.render = (t) => {
  render(ctx, t);
};

window.render(Number(Q.get('t') || 0));
window.READY = true;
