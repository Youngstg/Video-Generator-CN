// main.js — Dark Tech Keynote Entrypoint for 9Router
import { render, initFilm } from './film.js';

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const Q = new URLSearchParams(location.search);

await initFilm();
await document.fonts.ready;

window.DUR = 60.0;
window.render = (t) => {
  render(ctx, t);
};

window.render(Number(Q.get('t') || 0));
window.READY = true;
