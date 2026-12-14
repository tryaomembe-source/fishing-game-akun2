// painted-scene.js — parallax cove: phase-graded sky, sun/moon, layered
// mountains, lighthouse, pine shore, god-ray water, pier with lanterns,
// rain / breeze / fireflies. Pure drawing; game state comes in as `view`.

export const W = 1280, H = 800, SURFACE = 452;

const SKIES = [
  { top: "#2c4a7c", mid: "#e8875a", low: "#ffd9a0", water: "#2a6f8e", deep: "#123c55", sun: "#ffb347" },
  { top: "#3d8fd1", mid: "#8fd0ee", low: "#e8f7f2", water: "#2f9db8", deep: "#14617e", sun: "#fff3b0" },
  { top: "#3a2c5e", mid: "#c94f6d", low: "#ff9e5e", water: "#33557e", deep: "#16294d", sun: "#ff7b47" },
  { top: "#0a1430", mid: "#1b2c55", low: "#33507e", water: "#173a5e", deep: "#081c33", sun: "#f4f0d8" },
];

function ridge(ctx, baseY, amp, color, seed, t, drift) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-20, SURFACE + 4);
  for (let x = -20; x <= W + 20; x += 32) {
    const y = baseY
      - Math.abs(Math.sin((x + seed) * 0.004 + drift)) * amp
      - Math.sin((x + seed) * 0.011) * amp * 0.35;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W + 20, SURFACE + 4);
  ctx.closePath(); ctx.fill();
}

function pine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 2 * s, y - 14 * s, 4 * s, 14 * s);
  for (let i = 0; i < 3; i++) {
    const w = (26 - i * 6) * s, top = y - (34 + i * 20) * s;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, top + 24 * s);
    ctx.lineTo(x, top);
    ctx.lineTo(x + w / 2, top + 24 * s);
    ctx.closePath(); ctx.fill();
  }
}

export function drawSkyAndShore(ctx, view) {
  const sky = SKIES[view.phase];
  const g = ctx.createLinearGradient(0, 0, 0, SURFACE);
  g.addColorStop(0, sky.top); g.addColorStop(0.62, sky.mid); g.addColorStop(1, sky.low);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, SURFACE + 2);
  // stars at night / dusk
  if (view.phase >= 2) {
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 90; i++) {
      const sx = (i * 173) % W, sy = (i * 97) % 300;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(view.t * 1.3 + i));
      ctx.globalAlpha = (view.phase === 3 ? 0.9 : 0.4) * tw;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // sun / moon travelling with the day
  const sunX = 180 + view.dayFrac * 920;
  const sunY = view.phase === 3 ? 120 : 330 - Math.sin(view.dayFrac * Math.PI) * 240;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, sky.sun); glow.addColorStop(0.25, sky.sun + "88"); glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, view.phase === 3 ? 30 : 40, 0, Math.PI * 2); ctx.fill();
  if (view.phase === 3) {
    ctx.fillStyle = sky.top;
    ctx.beginPath(); ctx.arc(sunX + 14, sunY - 8, 26, 0, Math.PI * 2); ctx.fill();
  }
  // clouds drifting (faster in breeze, grey in rain)
  ctx.fillStyle = view.weather === 2 ? "rgba(70,80,100,0.75)" : "rgba(255,255,255,0.55)";
  for (let i = 0; i < 6; i++) {
    const speed = view.weather === 1 ? 14 : 5;
    const cx = ((i * 263 + view.t * speed) % (W + 320)) - 160;
    const cy = 56 + (i % 3) * 52;
    for (const [dx, dy, r] of [[0, 0, 42], [44, 8, 32], [-46, 10, 30], [8, -18, 30]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // birds
  if (view.phase < 3) {
    ctx.strokeStyle = "rgba(30,40,60,0.7)"; ctx.lineWidth = 2.4;
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 211 + view.t * 22) % (W + 120)) - 60;
      const by = 110 + (i % 3) * 36 + Math.sin(view.t * 2 + i) * 6;
      const flap = Math.sin(view.t * 9 + i * 2) * 6;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx, by - 5, bx + 1, by);
      ctx.quadraticCurveTo(bx + 3, by - 5, bx + 15, by + flap);
      ctx.stroke();
    }
  }
  // parallax ridges
  ridge(ctx, 392, 150, view.phase === 3 ? "#16264a" : "#5b7fa6", 40, view.t, 0);
  ridge(ctx, 428, 105, view.phase === 3 ? "#101f3e" : "#3d6486", 300, view.t, 0);
  // lighthouse on the far point, beam sweeping at dusk/night
  const lx = 1086, ly = 348;
  ctx.fillStyle = "#22344f";
  ctx.beginPath(); ctx.moveTo(lx - 70, SURFACE); ctx.lineTo(lx - 18, ly + 46);
  ctx.lineTo(lx + 42, ly + 46); ctx.lineTo(lx + 86, SURFACE); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8e2d4"; ctx.fillRect(lx - 13, ly - 62, 26, 108);
  ctx.fillStyle = "#c94f2e";
  ctx.fillRect(lx - 13, ly - 40, 26, 18); ctx.fillRect(lx - 13, ly - 2, 26, 18);
  ctx.fillStyle = "#24344d"; ctx.fillRect(lx - 16, ly - 78, 32, 16);
  ctx.fillStyle = "#ffd23c"; ctx.fillRect(lx - 8, ly - 74, 16, 10);
  if (view.phase >= 2) {
    const a = Math.sin(view.t * 0.45) * 0.5 + 2.75;
    const beam = ctx.createLinearGradient(lx, ly - 69, lx + Math.cos(a) * 520, ly - 69 + Math.sin(a) * 520);
    beam.addColorStop(0, "rgba(255,220,120,0.4)"); beam.addColorStop(1, "transparent");
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(lx, ly - 69);
    ctx.lineTo(lx + Math.cos(a - 0.09) * 540, ly - 69 + Math.sin(a - 0.09) * 540);
    ctx.lineTo(lx + Math.cos(a + 0.09) * 540, ly - 69 + Math.sin(a + 0.09) * 540);
    ctx.closePath(); ctx.fill();
  }
  // pine shore left + right
  for (let i = 0; i < 9; i++) pine(ctx, 18 + i * 34, SURFACE + 2, 0.8 + (i % 3) * 0.28, view.phase === 3 ? "#0d2036" : "#26503e");
  for (let i = 0; i < 5; i++) pine(ctx, 1150 + i * 32, SURFACE + 2, 0.7 + (i % 2) * 0.3, view.phase === 3 ? "#0d2036" : "#26503e");
}

export function drawWater(ctx, view) {
  const sky = SKIES[view.phase];
  const g = ctx.createLinearGradient(0, SURFACE, 0, H);
  g.addColorStop(0, sky.water); g.addColorStop(1, sky.deep);
  ctx.fillStyle = g; ctx.fillRect(0, SURFACE, W, H - SURFACE);
  // sun glitter path
  const sunX = 180 + view.dayFrac * 920;
  ctx.fillStyle = sky.sun;
  for (let i = 0; i < 46; i++) {
    const yy = SURFACE + 8 + i * 7.4;
    const spread = 26 + i * 3.4;
    const xx = sunX + Math.sin(i * 12.9898) * spread + Math.sin(view.t * 2 + i) * 6;
    ctx.globalAlpha = 0.34 * (1 - i / 52);
    ctx.fillRect(xx, yy, 22 + (i % 4) * 9, 3);
  }
  ctx.globalAlpha = 1;
  // god rays
  ctx.fillStyle = "rgba(255,240,190,0.07)";
  for (let i = 0; i < 5; i++) {
    const rx = 300 + i * 190 + Math.sin(view.t * 0.4 + i) * 24;
    ctx.beginPath();
    ctx.moveTo(rx, SURFACE); ctx.lineTo(rx + 70, SURFACE);
    ctx.lineTo(rx + 190, H); ctx.lineTo(rx + 40, H);
    ctx.closePath(); ctx.fill();
  }
  // caustic sparkles + drifting bubbles
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 60; i++) {
    const bx = (i * 149 + Math.sin(view.t + i) * 14) % W;
    const by = SURFACE + 26 + ((i * 83) % 300);
    ctx.globalAlpha = 0.12 + 0.3 * Math.abs(Math.sin(view.t * 1.7 + i * 1.3));
    ctx.beginPath(); ctx.arc(bx, by, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // seabed: sand, rocks, kelp, the wreck silhouette
  ctx.fillStyle = view.phase === 3 ? "#0a2438" : "#1d4d63";
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, H - 34 - Math.sin(x * 0.008) * 16);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(70,180,140,0.75)"; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (let i = 0; i < 14; i++) {
    const kx = 60 + i * 92, sway = Math.sin(view.t * 1.2 + i * 1.7) * 14;
    ctx.beginPath(); ctx.moveTo(kx, H - 30);
    ctx.quadraticCurveTo(kx + sway, H - 92, kx + sway * 1.6, H - 138 - (i % 3) * 22);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(10,26,40,0.85)"; // sunken wreck hull
  ctx.beginPath();
  ctx.moveTo(820, H - 42); ctx.quadraticCurveTo(920, H - 96, 1030, H - 52);
  ctx.lineTo(1010, H - 30); ctx.lineTo(850, H - 28); ctx.closePath(); ctx.fill();
  ctx.fillRect(918, H - 168, 7, 92); // mast
  // surface wave line
  ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE + Math.sin(x * 0.03 + view.t * 2.6) * 2.6 + Math.sin(x * 0.011 - view.t * 1.4) * 2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

export function drawPier(ctx, view) {
  // wooden pier from the left, lantern posts, crates, bucket, coiled rope
  ctx.fillStyle = "#4a3520";
  for (const px of [70, 190, 310, 420]) ctx.fillRect(px, SURFACE - 6, 16, 130);
  const deck = ctx.createLinearGradient(0, SURFACE - 34, 0, SURFACE - 8);
  deck.addColorStop(0, "#8a6238"); deck.addColorStop(1, "#63431f");
  ctx.fillStyle = deck;
  ctx.fillRect(0, SURFACE - 34, 472, 26);
  ctx.strokeStyle = "rgba(40,24,10,0.55)"; ctx.lineWidth = 2;
  for (let x = 34; x < 472; x += 38) { ctx.beginPath(); ctx.moveTo(x, SURFACE - 34); ctx.lineTo(x, SURFACE - 8); ctx.stroke(); }
  ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fillRect(0, SURFACE - 34, 472, 4);
  // crates + bucket with a tail flapping
  ctx.fillStyle = "#7a5527"; ctx.fillRect(52, SURFACE - 82, 52, 48);
  ctx.strokeStyle = "#4a3520"; ctx.strokeRect(52, SURFACE - 82, 52, 48);
  ctx.beginPath(); ctx.moveTo(52, SURFACE - 82); ctx.lineTo(104, SURFACE - 34);
  ctx.moveTo(104, SURFACE - 82); ctx.lineTo(52, SURFACE - 34); ctx.stroke();
  ctx.fillStyle = "#3d6e8c";
  ctx.beginPath(); ctx.moveTo(122, SURFACE - 66); ctx.lineTo(164, SURFACE - 66);
  ctx.lineTo(158, SURFACE - 34); ctx.lineTo(128, SURFACE - 34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#9fd8ff"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(143, SURFACE - 66, 21, 5, 0, 0, Math.PI * 2); ctx.stroke();
  // lantern posts with warm glow (brighter at night)
  for (const lx of [96, 438]) {
    ctx.fillStyle = "#33241a"; ctx.fillRect(lx - 4, SURFACE - 150, 8, 118);
    const flicker = 0.85 + Math.sin(view.t * 11 + lx) * 0.15;
    const glowR = (view.phase === 3 ? 120 : 62) * flicker;
    const glow = ctx.createRadialGradient(lx, SURFACE - 162, 4, lx, SURFACE - 162, glowR);
    glow.addColorStop(0, "rgba(255,196,80,0.75)"); glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow; ctx.fillRect(lx - glowR, SURFACE - 162 - glowR, glowR * 2, glowR * 2);
    ctx.fillStyle = "#24344d"; ctx.fillRect(lx - 13, SURFACE - 182, 26, 34);
    ctx.fillStyle = "#ffcf6e"; ctx.fillRect(lx - 9, SURFACE - 178, 18, 26);
    ctx.fillStyle = "#fff3c4"; ctx.fillRect(lx - 4, SURFACE - 172, 8, 14);
  }
  // fireflies at dusk/night
  if (view.phase >= 2) {
    ctx.fillStyle = "#ffe98a";
    for (let i = 0; i < 26; i++) {
      const fx = (i * 197 + Math.sin(view.t * 0.7 + i * 2.1) * 60 + W) % W;
      const fy = 300 + ((i * 61) % 170) + Math.cos(view.t * 0.9 + i) * 18;
      ctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(view.t * 1.8 + i * 1.4));
      ctx.beginPath(); ctx.arc(fx, fy, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // rain shower
  if (view.weather === 2) {
    ctx.strokeStyle = "rgba(190,220,255,0.55)"; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const rx = (i * 137 + view.t * 340) % (W + 80) - 40;
      const ry = (i * 89 + view.t * 720) % H;
      ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 24);
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    for (let i = 0; i < 24; i++) {
      const rx = (i * 211 + view.t * 60) % W;
      const rr = ((view.t * 26 + i * 7) % 16);
      ctx.globalAlpha = 1 - rr / 16;
      ctx.beginPath(); ctx.ellipse(rx, SURFACE + 4 + (i % 5) * 9, rr + 3, (rr + 3) * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

export function drawVignette(ctx) {
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, "transparent"); v.addColorStop(1, "rgba(4,10,22,0.42)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
