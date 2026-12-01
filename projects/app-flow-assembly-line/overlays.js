// Assembly-Line Overlays: Work Tickets, Subtitles, Speed Lines, and End Nameplate

function drawOverlays(t, cam) {
  // 1. Work-Ticket Subtitles
  drawSubtitles(t);
  
  // 2. High-speed speed lines during return packet rocket (43.5s - 49.5s)
  if (t >= 43.5 && t <= 49.5) {
    drawSpeedLines(t);
  }
  
  // 3. End Nameplate on Ground Line (55.5s - 60.0s)
  if (t >= 55.5) {
    drawEndNameplate(t);
  }
}

// Subtitles on Industrial Cream Work Tickets with Station Stubs
function drawSubtitles(t) {
  if (!window.CUES || !window.CUES.length) return;
  
  for (const c of window.CUES) {
    if (t < c.start || t > c.end + 0.3) continue;
    
    const pin = eo(seg(t, c.start, c.start + 0.25));
    const pout = ei(seg(t, c.end, c.end + 0.3));
    const op = Math.min(pin, 1 - pout);
    
    // Ticket geometry: bottom of the screen in vertical 1080x1920
    const w = 960, h = 124;
    const x = (1080 - w) / 2;
    const y = 1920 - 150 + (1 - pin) * 30 + pout * 40;
    const stub = 80;
    
    out(`<g data-sub="1" opacity="${f1(op)}">`);
    out(`<path d="${R(x, y, w, h, 6)}" fill="${C.groundD}" opacity="0.32" transform="translate(8 6)"/>`);
    shape(R(x, y, w, h, 6), C.cream, 2.8);
    
    // Left Stub with Station Number Circle
    const stationColors = [C.sun, C.sun, C.red, C.blush, C.teal, C.green, C.sun];
    const col = stationColors[c.station] || C.sun;
    fillOnly(R(x + 2, y + 2, stub - 2, h - 4, 4), col);
    out(`<path d="M${x + stub} ${y + 8}V${y + h - 8}" stroke="${C.ink}" stroke-width="2" stroke-dasharray="4 4"/>`);
    
    shape(E(x + stub / 2, y + h / 2, 22), C.cream, 2.4);
    txt(x + stub / 2, y + h / 2 + 8, String(c.station || 1), 24, { fam: FONT.sans, w: 900, anchor: 'middle' });
    
    // Text inside ticket
    const text = c.text;
    const words = text.split(' ');
    let line1 = text, line2 = '';
    if (words.length > 7) {
      const mid = Math.ceil(words.length / 2);
      line1 = words.slice(0, mid).join(' ');
      line2 = words.slice(mid).join(' ');
    }
    
    const stationNames = [
      '',
      'STASIUN 1 · INPUT PENGGUNA',
      'STASIUN 2 · API GATEWAY & FILTER WAF',
      'STASIUN 3 · BACKEND ENGINE & ORM',
      'STASIUN 4 · DATABASE STORAGE & B-TREE',
      'STASIUN 5 · SERIALISASI RESPONS JSON',
      'STASIUN 6 · RENDER CLIENT UI'
    ];
    const tagTitle = stationNames[c.station] || 'ALUR SISTEM';
    txt(x + stub + 24, y + 34, tagTitle, 13, { fam: FONT.sans, w: 900, fill: col, ls: 0.6 });
    
    if (line2) {
      txt(x + stub + 24, y + 68, line1, 21, { fam: FONT.sans, w: 700, fill: C.ink });
      txt(x + stub + 24, y + 98, line2, 21, { fam: FONT.sans, w: 700, fill: C.ink });
    } else {
      txt(x + stub + 24, y + 78, line1, 23, { fam: FONT.sans, w: 700, fill: C.ink });
    }
    
    out('</g>');
  }
}

// Speed Lines during vertical return rocket
function drawSpeedLines(t) {
  const q = pulse(t, 43.5, 6.0);
  if (q <= 0) return;
  for (const [xOff, yOff, len] of [[-35, -80, 160], [35, -40, 180], [-55, 30, 140], [55, 60, 170]]) {
    const shift = (t * 1400) % 300;
    line([[540 + xOff, 960 + yOff - shift], [540 + xOff, 960 + yOff - shift + len]], 3.5, C.cream, 'opacity="0.85"');
  }
}

// Industrial Nameplate dropping on Ground Line
function drawEndNameplate(t) {
  const drop = spring(t - 55.5, 7, 0.4);
  const w = 840, h = 160;
  const x = (1080 - w) / 2;
  const y = lerp(2000, 1580, drop);
  
  out(`<g transform="translate(0 0)">`);
  shadow(R(x, y, w, h, 8), 12, 10, C.groundD);
  shape(R(x, y, w, h, 8), C.cream, 3.5);
  shape(R(x + 10, y + 10, w - 20, h - 20, 5), null, 1.8);
  
  for (const [rx, ry] of [[x + 22, y + 22], [x + w - 22, y + 22], [x + 22, y + h - 22], [x + w - 22, y + h - 22]]) {
    out(`<circle cx="${rx}" cy="${ry}" r="4" fill="${C.ink}"/>`);
  }
  
  txt(x + w / 2, y + 48, 'REQUEST-RESPONSE LIFECYCLE', 30, { fam: FONT.sans, w: 900, anchor: 'middle', fill: C.ink, ls: 1.2 });
  line([[x + 60, y + 68], [x + w - 60, y + 68]], 2.4, C.red);
  txt(x + w / 2, y + 100, 'Alur Aplikasi: Dari Input Pengguna ke Database dan Kembali', 20, { fam: FONT.sans, w: 700, anchor: 'middle', fill: C.ink });
  txt(x + w / 2, y + 132, 'Assembly-Line Diagram · Lemo-Opuscar Studio', 14, { fam: FONT.sans, w: 600, anchor: 'middle', fill: C.groundL, ls: 0.5 });
  out('</g>');
}
