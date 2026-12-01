// Assembly-Line Full-Film Orchestration (60.00s @ 24 fps, 1080x1920 Vertical)
// Dynamic 2D camera trucking across wide multi-room factory world

window.DUR = 60.0;
window.CUES = [];

fetch('cues.json')
  .then(res => res.json())
  .then(data => {
    window.CUES = data;
    console.log('Loaded cues.json:', window.CUES.length, 'cues');
  })
  .catch(err => {
    console.warn('Failed to fetch cues.json:', err);
  });

// ---------- Dynamic 2D Camera Controller ----------
function camera(t) {
  // Shot 1: Trucking right with cargo in Client Packaging Wing (0 - 11.0s)
  if (t < 11.0) {
    const p = ss(seg(t, 1.2, 10.5));
    return {
      x: lerp(740, 1400, p),
      y: 480,
      z: 1.25
    };
  }
  // Transition 1 -> 2: Angled glide down chute into Station 2 (11.0 - 12.5s)
  else if (t < 12.5) {
    const p = eio(seg(t, 11.0, 12.5));
    return {
      x: lerp(1400, 1750, p),
      y: lerp(480, 980, p),
      z: 1.25
    };
  }
  // Shot 2: Trucking right across Gateway Customs (12.5 - 21.0s)
  else if (t < 21.0) {
    const p = ss(seg(t, 12.5, 20.5));
    return {
      x: lerp(1750, 2450, p),
      y: 980 + Math.sin(t * 0.8) * 8,
      z: 1.25
    };
  }
  // Transition 2 -> 3: Plunge down chute into Backend Foundry (21.0 - 22.8s)
  else if (t < 22.8) {
    const p = eio(seg(t, 21.0, 22.8));
    return {
      x: lerp(2450, 1150, p),
      y: lerp(980, 1540, p),
      z: 1.25
    };
  }
  // Shot 3: Trucking right across Backend Foundry (22.8 - 31.5s)
  else if (t < 31.5) {
    const p = ss(seg(t, 22.8, 31.0));
    return {
      x: lerp(1150, 1950, p),
      y: 1540,
      z: 1.25 + 0.02 * ss(seg(t, 23.0, 31.0))
    };
  }
  // Transition 3 -> 4: Elevator shaft plunge into Database Vault (31.5 - 33.2s)
  else if (t < 33.2) {
    const p = eio(seg(t, 31.5, 33.2));
    return {
      x: lerp(1950, 1400, p),
      y: lerp(1540, 2120, p),
      z: 1.25
    };
  }
  // Shot 4: Subterranean Database Vault & ACID Commit (33.2 - 43.5s)
  else if (t < 43.5) {
    const p = ss(seg(t, 33.2, 40.0));
    const commitZoom = pulse(t, 38.0, 1.8) * 0.08;
    return {
      x: lerp(1400, 1920, p),
      y: 2120,
      z: 1.25 + commitZoom
    };
  }
  // Shot 5: High-speed chase following express canister up vacuum tube! (43.5 - 49.5s)
  else if (t < 49.5) {
    const cargo = getCargoPos(t);
    return {
      x: cargo.x,
      y: cargo.y,
      z: 1.18
    };
  }
  // Shot 6: Arrival at Client Phone Terminal & Green Checkmark Paint (49.5 - 53.0s)
  else if (t < 53.0) {
    return {
      x: 720,
      y: 460,
      z: 1.30
    };
  }
  // Shot 7: THE GREAT PULL-BACK! (53.0 - 60.0s)
  else {
    const p = eio(seg(t, 53.0, 58.0));
    const z0 = 1.30;
    const z1 = 0.46;
    const z = Math.exp(lerp(Math.log(z0), Math.log(z1), p));
    return {
      x: lerp(720, 1780, p),
      y: lerp(460, 1300, p),
      z: z
    };
  }
}

// ---------- Main Render Loop ----------
function render(t) {
  S.length = 0;
  UID = 0;
  
  const cam = camera(t);
  ZL = cam.z;
  KS = cam.z < 1 ? Math.pow(cam.z, -0.6) : Math.pow(cam.z, -0.75);
  
  out(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">`);
  out(`<rect width="1080" height="1920" fill="${C.paper}"/>`);
  
  // World Layer (Scaled & Translated by Camera)
  out(`<g transform="translate(540 960) scale(${cam.z.toFixed(5)}) translate(${(-cam.x).toFixed(2)} ${(-cam.y).toFixed(2)})">`);
  drawFactory(t, cam);
  out('</g>');
  
  // Screen Overlay Layer (Fixed subtitles and end card)
  drawOverlays(t, cam);
  
  out('</svg>');
  
  const stage = document.getElementById('stage');
  if (stage) {
    stage.innerHTML = S.join('');
  }
}

function initGrain() {
  const canvas = document.getElementById('grain');
  if (!canvas) return;
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(1080, 1920);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const val = (Math.random() * 80 + 175) | 0;
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
    data[i + 3] = 40;
  }
  ctx.putImageData(imgData, 0, 0);
}

window.render = render;
window.addEventListener('DOMContentLoaded', () => {
  initGrain();
  document.fonts.ready.then(() => {
    window.render(0.0);
    window.READY = true;
    console.log('Assembly-Line V2 Engine READY.');
  });
});
