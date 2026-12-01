// Dynamic 2D Sprawling Factory World: Request-Response Lifecycle
// Full multi-directional elevation cut-away factory: 3600 x 2400 world space

const WORLD = {
  W: 3600,
  H: 2600,
  GROUND: 2480
};

// Cargo Movement Trajectory across the 2D world
function getCargoPos(t) {
  // Station 1: Client Packaging Wing (0 - 11.5s)
  if (t < 1.2) {
    return { x: 720, y: 440, k: 0.8, visible: false, state: 'raw' };
  } else if (t < 3.8) {
    const p = ss(seg(t, 1.2, 3.8));
    return { x: 720, y: lerp(440, 560, p), k: lerp(0.5, 1.0, p), visible: true, state: 'raw', label: 'HTTP REQ' };
  } else if (t < 7.5) {
    const p = ss(seg(t, 3.8, 7.5));
    return { x: lerp(720, 1150, p), y: 560, k: 1.0, visible: true, state: 'encrypting', label: 'TLS 1.3', sealed: true };
  } else if (t < 10.2) {
    const p = ss(seg(t, 7.5, 10.2));
    return { x: lerp(1150, 1420, p), y: 560, k: 1.0, visible: true, state: 'encrypted', label: 'TLS ENCRYPTED', sealed: true };
  } else if (t < 11.8) {
    // Chute 1 -> 2: Angled slide into Gateway Customs
    const p = eio(seg(t, 10.2, 11.8));
    return { x: lerp(1420, 1680, p), y: lerp(560, 1060, p), k: 1.0, visible: true, state: 'in_transit', label: 'TLS ENCRYPTED', sealed: true };
  }
  
  // Station 2: Gateway Customs (11.8 - 21.5s)
  else if (t < 14.5) {
    const p = ss(seg(t, 11.8, 14.5));
    return { x: lerp(1680, 1950, p), y: 1060, k: 1.0, visible: true, state: 'waf_scan', label: 'WAF SCAN', sealed: true };
  } else if (t < 17.5) {
    const p = ss(seg(t, 14.5, 17.5));
    return { x: lerp(1950, 2180, p), y: 1060, k: 1.0, visible: true, state: 'rate_passed', label: 'RATE PASS', sealed: true };
  } else if (t < 20.2) {
    const p = ss(seg(t, 17.5, 20.2));
    return { x: lerp(2180, 2480, p), y: 1060, k: 1.0, visible: true, state: 'jwt_verified', label: 'JWT AUTH', sealed: true };
  } else if (t < 22.2) {
    // Chute 2 -> 3: Drops down and routes left to Station 3
    const p = eio(seg(t, 20.2, 22.2));
    if (p < 0.5) {
      const u = p / 0.5;
      return { x: lerp(2480, 2520, u), y: lerp(1060, 1380, u), k: 1.0, visible: true, state: 'in_transit', label: 'DECONSTRUCT' };
    } else {
      const u = (p - 0.5) / 0.5;
      return { x: lerp(2520, 1080, u), y: lerp(1380, 1600, u), k: 1.0, visible: true, state: 'in_transit', label: 'DECONSTRUCT' };
    }
  }
  
  // Station 3: Backend Foundry (22.2 - 32.0s)
  else if (t < 25.0) {
    const p = ss(seg(t, 22.2, 25.0));
    return { x: lerp(1080, 1350, p), y: 1600, k: 1.0, visible: true, state: 'json_unpacked', label: 'JSON AST' };
  } else if (t < 28.5) {
    const p = ss(seg(t, 25.0, 28.5));
    const bounce = pulse(t, 26.5, 0.4) * 8;
    return { x: lerp(1350, 1720, p), y: 1600 + bounce, k: 1.0, visible: true, state: 'sql_forged', label: 'PARAM SQL' };
  } else if (t < 31.0) {
    const p = ss(seg(t, 28.5, 31.0));
    return { x: lerp(1720, 1960, p), y: 1600, k: 1.0, visible: true, state: 'sql_forged', label: 'SQL QUERY' };
  } else if (t < 32.5) {
    // Chute 3 -> 4: Drops into Database Vault
    const p = eio(seg(t, 31.0, 32.5));
    return { x: lerp(1960, 1300, p), y: lerp(1600, 2220, p), k: 1.0, visible: true, state: 'vault_plunge', label: 'SQL QUERY' };
  }
  
  // Station 4: Subterranean Database Vault (32.5 - 43.5s)
  else if (t < 36.5) {
    const p = ss(seg(t, 32.5, 36.5));
    return { x: lerp(1300, 1600, p), y: 2220, k: 1.0, visible: true, state: 'btree_index', label: 'B-TREE SEARCH' };
  } else if (t < 40.5) {
    const p = ss(seg(t, 36.5, 40.5));
    const commitP = pulse(t, 38.0, 0.6) * 10;
    return { x: lerp(1600, 1920, p), y: 2220 + commitP, k: 1.0, visible: true, state: 'acid_committed', label: 'ACID COMMITTED', isGolden: (t >= 38.0) };
  } else if (t < 43.5) {
    const p = ss(seg(t, 40.5, 43.5));
    return { x: lerp(1920, 2520, p), y: 2220, k: 1.0, visible: true, state: 'ready_canister', label: '200 OK CANISTER', isGolden: true };
  }
  
  // Station 5: High-speed Express Pneumatic Tube (43.5 - 50.5s)
  else if (t < 49.5) {
    const p = eio(seg(t, 43.5, 49.5));
    let x, y;
    if (p < 0.35) {
      const u = p / 0.35;
      x = lerp(2520, 2850, ss(u));
      y = lerp(2180, 900, u);
    } else if (p < 0.7) {
      const u = (p - 0.35) / 0.35;
      x = lerp(2850, 1600, ss(u));
      y = lerp(900, 210, ss(u));
    } else {
      const u = (p - 0.7) / 0.3;
      x = lerp(1600, 520, ss(u));
      y = lerp(210, 440, ss(u));
    }
    return { x, y, k: 0.9, visible: true, state: 'rocket', label: '200 OK', isGolden: true };
  } else if (t < 52.0) {
    const p = eo(seg(t, 49.5, 52.0));
    return { x: lerp(520, 720, p), y: 440, k: 1.1, visible: true, state: 'delivered', isGolden: true };
  } else {
    return { x: 720, y: 440, k: 1.1, visible: true, state: 'completed', isGolden: true };
  }
}

// Draw Entire 2D Sprawling Factory
function drawFactory(t, cam) {
  drawFactoryArchitecture(t);
  drawStructuralBeams(t);
  
  drawStation1(t);
  drawStation2(t);
  drawStation3(t);
  drawStation4(t);
  
  drawPipesAndChutes(t);
  
  const cargo = getCargoPos(t);
  if (cargo.visible) {
    requestParcel(cargo.x, cargo.y, cargo.k, {
      label: cargo.label,
      sealed: cargo.sealed,
      bg: cargo.isGolden ? C.sunL : C.cream,
      stripe: cargo.isGolden ? C.green : (cargo.state.includes('waf') || cargo.state.includes('jwt') ? C.red : (cargo.state.includes('sql') ? C.blush : C.sun)),
      status: cargo.isGolden ? '200 OK' : null,
      statusCol: C.green
    });
  }
  
  if (t >= 50.0) {
    drawStationNodeGlows(t);
  }
}

function drawFactoryArchitecture(t) {
  const gy = WORLD.GROUND;
  
  // Ground Line with Rivets
  fillOnly(R(-2000, gy, 8000, 300), C.paperD);
  line([[-2000, gy], [6000, gy]], 4, C.ink);
  for (let x = -1000; x < 5000; x += 140) {
    out(`<circle cx="${x}" cy="${gy + 14}" r="3" fill="${C.ink}"/>`);
  }
  
  // Industrial Factory Silhouette
  const cavityD = 'M480 240H1560V720H2660V1240H2100V1800H2700V2460H1100V1800H900V1240H480Z';
  shadow(cavityD, 24, 18, C.shade);
  shape(cavityD, C.ground, 4.5);
  shape(cavityD, null, 2.5);
  
  // Rooftop Industrial Steel Trusses & Air Vents
  for (let x = 520; x < 1500; x += 120) {
    line([[x, 240], [x, 210], [x + 60, 210], [x + 60, 240]], 2.4, C.groundL);
    line([[x, 240], [x + 60, 210]], 2, C.groundL);
  }
}

function drawStructuralBeams(t) {
  slab(520, 700, 1020, 24);
  slab(1600, 1200, 1040, 24);
  slab(920, 1760, 1160, 24);
  slab(1120, 2360, 1540, 28);
}

// ----------------- STATION 1: CLIENT PACKAGING WING -----------------
function drawStation1(t) {
  const rx = 540, ry = 280, rw = 980, rh = 400;
  room(rx, ry, rw, rh, C.sun);
  
  const lit1 = t >= 0.5;
  // Plaque placed at right side (x = 1040) so vacuum pipe on left never crosses it!
  plaque(rx + 500, ry + 16, 'CLIENT PACKAGING WING', 'Form Input, Serialisasi & Enkripsi TLS 1.3', { n: 1, lit: lit1, w: 430 });
  
  // Phone Terminal on Pedestal
  const px = 720, py = 460, pw = 250, ph = 160;
  shadow(R(px - pw / 2, py - ph / 2, pw, ph, 12), 8, 8);
  shape(R(px - pw / 2, py - ph / 2, pw, ph, 12), C.codeBg, 3);
  shape(R(px - 25, py - ph / 2 + 6, 50, 5, 2), C.ink, 0);
  
  const delivered = t >= 50.0;
  if (delivered) {
    shape(R(px - pw / 2 + 14, py - ph / 2 + 20, pw - 28, ph - 34, 6), '#E6F4EA', 2);
    shape(E(px, py - 10, 24), C.green, 2.2);
    txt(px, py - 3, '✓', 24, { fam: FONT.sans, w: 900, fill: C.cream, anchor: 'middle' });
    txt(px, py + 26, 'PESANAN BERHASIL!', 13, { fam: FONT.sans, w: 800, fill: C.ink, anchor: 'middle' });
    txt(px, py + 42, 'Status: 200 OK (Render GPU)', 10, { fam: FONT.mono, w: 700, fill: '#1E7E34', anchor: 'middle' });
  } else {
    shape(R(px - pw / 2 + 14, py - ph / 2 + 20, pw - 28, ph - 34, 6), C.wall, 2);
    txt(px - 95, py - 38, 'MOBILE APPLICATION', 11, { fam: FONT.sans, w: 800, fill: C.ink });
    shape(R(px - 95, py - 24, 190, 16, 3), C.cream, 1.2);
    txt(px - 88, py - 12, 'POST /api/v1/checkout', 9, { fam: FONT.mono, w: 600, fill: C.groundD });
    shape(R(px - 95, py - 4, 190, 16, 3), C.cream, 1.2);
    txt(px - 88, py + 8, 'Body: { "cart_id": 8942 }', 9, { fam: FONT.mono, w: 600, fill: C.groundD });
    
    const btnActive = t >= 1.2;
    shape(R(px - 70, py + 16, 140, 22, 5), btnActive ? C.green : C.sun, 1.8);
    txt(px, py + 31, btnActive ? 'TRANSMITTING...' : 'PESAN SEKARANG', 10, { fam: FONT.sans, w: 900, fill: C.cream, anchor: 'middle' });
  }
  
  if (t >= 0.8 && t <= 2.2) {
    const p = pulse(t, 1.0, 0.4);
    const fx = px + 20, fy = py + 26 + (1 - p) * 14;
    shape(E(fx, fy, 7), C.skin, 1.8);
    line([[fx, fy], [fx + 16, fy + 30]], 5, C.skin);
  }
  
  // Conveyor Belt
  belt([650, 560], [1420, 560], 0.95);
  trestle(670, 560, 660);
  trestle(1050, 560, 660);
  trestle(1390, 560, 660);
  
  // TLS Encryptor Clamp at x = 1150
  const encX = 1150;
  shape(R(encX - 30, 420, 60, 100, 4), C.wallD, 2.6);
  shape(R(encX - 20, 430, 40, 50, 3), C.sunD, 2);
  txt(encX, 460, 'TLS 1.3', 10, { fam: FONT.mono, w: 900, fill: C.cream, anchor: 'middle' });
  shape(R(encX - 16, 490, 32, 26, 3), '#D4AF37', 2);
  line([[encX - 10, 490], [encX - 10, 478]], 3, C.ink);
  line([[encX + 10, 490], [encX + 10, 478]], 3, C.ink);
  line([[encX - 10, 478], [encX + 10, 478]], 3, C.ink);
  
  worker(600, 560, { coat: C.cream, cap: C.sun, front: [120, -30], lean: 6 });
  worker(1320, 560, { coat: C.cream, cap: C.sun, front: [70, -20], back: [-40, 0], flip: true });
  
  tag(rx + 24, ry + rh - 64, 'TCP & TLS 1.3', 'Serialisasi JSON & Handshake Enkripsi', C.sun, { w: 350 });
}

// ----------------- STATION 2: GATEWAY CUSTOMS (API GATEWAY & AUTH) -----------------
function drawStation2(t) {
  const rx = 1620, ry = 760, rw = 1020, rh = 420;
  room(rx, ry, rw, rh, C.red);
  
  const lit2 = t >= 11.5;
  plaque(rx + 24, ry + 16, 'GATEWAY CUSTOMS HOUSE', 'Terminasi TLS, Inspeksi WAF & JWT', { n: 2, lit: lit2, w: 420 });
  
  belt([1680, 1060], [2560, 1060], 0.95);
  trestle(1710, 1060, 1160);
  trestle(2100, 1060, 1160);
  trestle(2500, 1060, 1160);
  
  // Optical WAF Laser Scanner
  const ax = 1950, ay = 1020;
  shape(R(ax - 28, ay - 110, 56, 110, 6), C.wallD, 2.6);
  shape(R(ax - 18, ay - 96, 36, 80, 4), C.groundD, 2);
  
  if (t >= 12.5 && t <= 16.0) {
    const laserY = ay - 90 + Math.sin(t * 14) * 35;
    line([[ax - 40, laserY], [ax + 40, laserY]], 4, C.red, 'opacity="0.9"');
    out(`<circle cx="${ax}" cy="${laserY}" r="6" fill="${C.redL}"/>`);
  }
  
  const pass = t >= 16.5;
  lamp(ax, ry + 40, ay - 110, true);
  shape(E(ax, ay - 120, 12), pass ? C.green : C.red, 2.4);
  txt(ax + 24, ay - 115, pass ? 'WAF CLEAN · PASS' : 'SCANNING SQLi/XSS...', 11, { fam: FONT.mono, w: 700, fill: pass ? C.green : C.red });
  
  // Token Bucket Turnstile
  const bx = 2180, by = 960;
  shape(R(bx - 36, by - 55, 72, 95, 6), C.wallD, 2.6);
  shape(R(bx - 26, by - 44, 52, 70, 4), C.codeBg, 2);
  txt(bx, by - 28, 'RATE LIMIT', 8, { fam: FONT.mono, w: 800, fill: C.cream, anchor: 'middle' });
  for (let i = 0; i < 4; i++) {
    shape(E(bx - 12 + (i % 2) * 24, by - 8 + (Math.floor(i / 2)) * 16, 6), C.sun, 1.6);
  }
  
  // Gatekeeper Officer
  const stopSignRaised = t < 18.0;
  worker(2380, 1060, {
    coat: C.cream,
    cap: C.red,
    lean: -5,
    front: stopSignRaised ? [160, 0] : [70, -20],
    prop: h => {
      if (h) {
        if (stopSignRaised) {
          line([[h[0], h[1]], [h[0] + 4, h[1] - 40]], 3, C.ink);
          shape(E(h[0] + 4, h[1] - 50, 18), C.red, 2.2);
          txt(h[0] + 4, h[1] - 44, 'STOP', 10, { fam: FONT.sans, w: 900, fill: C.cream, anchor: 'middle' });
        } else {
          line([[h[0], h[1]], [h[0] + 20, h[1] - 10]], 3, C.ink);
          shape(E(h[0] + 28, h[1] - 10, 16), C.green, 2.2);
          txt(h[0] + 28, h[1] - 5, 'PASS', 9, { fam: FONT.sans, w: 900, fill: C.cream, anchor: 'middle' });
        }
      }
    }
  });
  
  tag(rx + 24, ry + rh - 64, 'WAF & JWT AUTH', 'Otentikasi Kriptografi & Token Bucket', C.red, { w: 350 });
}

// ----------------- STATION 3: BACKEND TRANSFORMATION FOUNDRY -----------------
function drawStation3(t) {
  const rx = 940, ry = 1320, rw = 1120, rh = 420;
  room(rx, ry, rw, rh, C.blush);
  
  const lit3 = t >= 22.0;
  plaque(rx + 24, ry + 16, 'BACKEND TRANSFORMATION FOUNDRY', 'JSON Lexer, Aturan Bisnis & ORM Forge', { n: 3, lit: lit3, w: 430 });
  
  belt([1040, 1600], [2020, 1600], 0.95);
  trestle(1070, 1600, 1720);
  trestle(1500, 1600, 1720);
  trestle(1970, 1600, 1720);
  
  // Robotic Claw
  const cx = 1250, cy = 1460;
  shape(R(cx - 30, cy - 60, 60, 40, 4), C.wallD, 2.4);
  line([[cx, cy - 20], [cx - 16, cy + 30]], 4, C.ink);
  line([[cx, cy - 20], [cx + 16, cy + 30]], 4, C.ink);
  shape(E(cx - 16, cy + 30, 6), C.blush, 1.8);
  shape(E(cx + 16, cy + 30, 6), C.blush, 1.8);
  txt(cx, cy - 35, 'UNBOXING', 8, { fam: FONT.mono, w: 800, fill: C.ink, anchor: 'middle' });
  
  // Logic Gears
  const ang = (t * 85) % 360;
  gear(1460, 1450, 48, 12, ang, C.blush);
  gear(1536, 1484, 34, 9, -ang * 1.4, C.sun);
  gear(1430, 1518, 26, 7, -ang * 1.8, C.teal);
  
  // ORM Press
  const pressX = 1720;
  shape(R(pressX - 35, 1370, 70, 160, 4), C.wallD, 2.8);
  const pressStamp = pulse(t, 26.5, 0.4);
  const pistonY = 1460 + pressStamp * 45;
  shape(R(pressX - 22, pistonY, 44, 40, 3), C.ink, 2.4);
  shape(R(pressX - 30, pistonY + 36, 60, 14, 2), C.red, 2);
  txt(pressX, pistonY + 47, 'SQL FORGE', 9, { fam: FONT.mono, w: 900, fill: C.cream, anchor: 'middle' });
  
  worker(1860, 1600, { coat: C.cream, cap: C.blush, front: [140, -10], lean: -8 });
  
  const px = 1880, py = 1420;
  shape(R(px - 50, py - 35, 100, 65, 4), C.codeBg, 2.2);
  txt(px - 42, py - 20, 'CONNECTION POOL', 7, { fam: FONT.mono, w: 700, fill: C.sunL });
  txt(px - 42, py - 6, 'leased: 1 socket', 7, { fam: FONT.mono, w: 600, fill: C.green });
  txt(px - 42, py + 8, 'idle: 19 sockets', 7, { fam: FONT.mono, w: 600, fill: C.wall });
  txt(px - 42, py + 22, 'timeout: 5000ms', 7, { fam: FONT.mono, w: 600, fill: C.redL });
  
  tag(rx + 24, ry + rh - 64, 'ORM & POOLING', 'Transformasi JSON ke Parameterized SQL', C.blush, { w: 360 });
}

// ----------------- STATION 4: SUBTERRANEAN DATABASE VAULT -----------------
function drawStation4(t) {
  const rx = 1140, ry = 1880, rw = 1480, rh = 460;
  room(rx, ry, rw, rh, C.teal);
  
  const lit4 = t >= 32.5;
  plaque(rx + 24, ry + 16, 'DATABASE ARCHIVE VAULT', 'Pencarian B-Tree, Kunci MVCC & Komit ACID', { n: 4, lit: lit4, w: 430 });
  
  belt([1240, 2220], [2560, 2220], 0.95);
  trestle(1280, 2220, 2320);
  trestle(1880, 2220, 2320);
  trestle(2500, 2220, 2320);
  
  // B+ Tree Index Carousel
  const btreeX = 1520, btreeY = 2070;
  const btreeAng = (t * 50) % 360;
  shape(E(btreeX, btreeY, 75), C.wallD, 3);
  shape(E(btreeX, btreeY, 65), C.codeBg, 2);
  for (let r = 22; r <= 52; r += 15) {
    out(`<circle cx="${btreeX}" cy="${btreeY}" r="${r}" fill="none" stroke="${C.groundL}" stroke-width="1.8" stroke-dasharray="4 6"/>`);
  }
  const rad = btreeAng * Math.PI / 180;
  line([[btreeX, btreeY], [btreeX + Math.cos(rad) * 60, btreeY + Math.sin(rad) * 60]], 3, C.sun);
  shape(E(btreeX + Math.cos(rad) * 60, btreeY + Math.sin(rad) * 60, 6), C.sunL, 2);
  txt(btreeX, btreeY + 6, 'B+ TREE', 12, { fam: FONT.mono, w: 900, fill: C.cream, anchor: 'middle' });
  
  // Hydraulic ACID Press
  const clampX = 1880;
  line([[clampX - 35, 1940], [clampX - 35, 2180]], 5, C.ink);
  line([[clampX + 35, 1940], [clampX + 35, 2180]], 5, C.ink);
  shape(R(clampX - 45, 1930, 90, 28, 4), C.wallD, 2.6);
  
  const committed = t >= 38.0;
  const ramDown = pulse(t, 38.0, 0.6);
  const ramY = 2000 + (committed ? 90 : ramDown * 90);
  shape(R(clampX - 25, ramY, 50, 60, 4), C.teal, 2.8);
  shape(R(clampX - 38, ramY + 54, 76, 18, 2), committed ? C.green : C.ink, 2);
  txt(clampX, ramY + 67, committed ? 'ACID COMMITTED' : 'COMMIT WAL', 8, { fam: FONT.mono, w: 900, fill: C.cream, anchor: 'middle' });
  
  if (t >= 38.0 && t <= 40.0) {
    const puff = seg(t, 38.0, 40.0);
    out(`<circle cx="${clampX - 45 - puff * 25}" cy="${ramY + 40}" r="${12 + puff * 18}" fill="${C.wallS}" opacity="${1 - puff}"/>`);
    out(`<circle cx="${clampX + 45 + puff * 25}" cy="${ramY + 40}" r="${12 + puff * 18}" fill="${C.wallS}" opacity="${1 - puff}"/>`);
  }
  
  // WAL Server Rack
  const dx = 2220, dy = 2040;
  shape(R(dx - 36, dy - 60, 72, 120, 6), C.wallD, 2.6);
  for (let i = 0; i < 4; i++) {
    const py = dy - 42 + i * 26;
    shape(R(dx - 28, py, 56, 16, 3), C.codeBg, 1.8);
    out(`<circle cx="${dx + 18}" cy="${py + 8}" r="3" fill="${committed ? C.green : C.sun}"/>`);
  }
  txt(dx, dy + 75, 'WAL NVMe DISK', 9, { fam: FONT.mono, w: 800, fill: C.ink, anchor: 'middle' });
  
  worker(1360, 2220, { coat: C.cream, cap: C.teal, front: [130, -20], lean: 6 });
  tag(rx + 24, ry + rh - 64, 'B-TREE & ACID', 'Kunci MVCC & Durabilitas fsync()', C.teal, { w: 360 });
}

// Interconnecting Chutes & Pipes (Architecturally routed along walls)
function drawPipesAndChutes(t) {
  // Chute 1 -> 2: Angled slide from Client Packaging to Customs House
  pipe([[1420, 560], [1680, 1060]], 28, C.sun, C.sunL);
  flange(1420, 560, 28, false);
  flange(1680, 1060, 28, false);
  
  // Chute 2 -> 3: Drops down and routes cleanly along structural wall into Foundry
  const chute23 = [
    [2480, 1060],
    [2520, 1220],
    [2520, 1380],
    [1080, 1380],
    [1080, 1600]
  ];
  pipe(rpoly(chute23, 30), 28, C.red, C.redL);
  flange(2480, 1060, 28, false);
  flange(1080, 1600, 28, false);
  
  // Chute 3 -> 4: Drops down along right bulkhead into Database Vault
  const chute34 = [
    [1960, 1600],
    [2020, 1780],
    [1300, 1780],
    [1300, 2220]
  ];
  pipe(rpoly(chute34, 30), 28, C.blush, C.blushL);
  flange(1960, 1600, 28, false);
  flange(1300, 2220, 28, false);
  
  // High-Speed Express Pneumatic Vacuum Tube (Cleanly routed around perimeter)
  // Vault (2520, 2180) -> up x=2850 -> across y=210 -> enters Phone at (520, 440)
  const retPts = [
    [2520, 2180],
    [2850, 2180],
    [2850, 210],
    [520, 210],
    [520, 440],
    [650, 440]
  ];
  pipe(rpoly(retPts, 40), 30, C.green, '#85E89D');
  flange(2520, 2180, 30, true);
  flange(650, 440, 30, true);
  
  if (t >= 43.5 && t <= 50.5) {
    const shift = (t * 1000) % 300;
    for (let y = 2100 - shift; y > 300; y -= 300) {
      chev(2850, y, 0, C.cream, 1.3, 0.9);
    }
  }
}

// Station Node Glows for the Grand Pull-Back
function drawStationNodeGlows(t) {
  const nodes = [
    { n: 1, x: 1040, y: 310, tOn: 51.2 },
    { n: 2, x: 1680, y: 790, tOn: 51.9 },
    { n: 3, x: 1000, y: 1350, tOn: 52.6 },
    { n: 4, x: 1200, y: 1910, tOn: 53.3 },
    { n: 5, x: 2850, y: 1400, tOn: 54.0 },
    { n: 6, x: 720, y: 390, tOn: 54.7 }
  ];
  
  for (const nd of nodes) {
    if (t >= nd.tOn) {
      const pop = spring(t - nd.tOn, 8, 0.4);
      out(`<g transform="translate(${nd.x} ${nd.y}) scale(${pop})">`);
      out(`<circle cx="0" cy="0" r="34" fill="${C.sunL}" opacity="0.45"/>`);
      shape(E(0, 0, 25), C.sun, 3);
      txt(0, 9, String(nd.n), 26, { fam: FONT.sans, w: 900, anchor: 'middle', fill: C.ink });
      out('</g>');
    }
  }
}
