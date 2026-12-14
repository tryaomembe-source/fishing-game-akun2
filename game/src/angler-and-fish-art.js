// angler-and-fish-art.js — hand-drawn canvas art: species-true fish bodies
// (slim / deep / long / catfish / eel plans, spots, bands, stripes, glow)
// and the lantern-pier angler whose rod bends with line tension.

export function drawSpeciesFish(ctx, sp, x, y, len, angle, tailPhase, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  const h = len * (sp.shape === "deep" ? 0.52 : sp.shape === "eel" ? 0.16 : sp.shape === "cat" ? 0.4 : 0.3);
  const wag = Math.sin(tailPhase) * len * 0.09;
  if (sp.pattern === "glow") {
    ctx.shadowColor = sp.fin;
    ctx.shadowBlur = len * 0.22;
  }
  // tail fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.68, -h * 0.85 + wag);
  ctx.lineTo(-len * 0.6, wag * 0.4);
  ctx.lineTo(-len * 0.68, h * 0.85 + wag);
  ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -h, 0, h);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.62, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  if (sp.shape === "eel") {
    ctx.moveTo(-len * 0.55, wag * 0.6);
    ctx.quadraticCurveTo(-len * 0.1, -h * 1.5, len * 0.34, -h * 0.55);
    ctx.quadraticCurveTo(len * 0.56, 0, len * 0.34, h * 0.55);
    ctx.quadraticCurveTo(-len * 0.1, h * 1.5, -len * 0.55, wag * 0.6);
  } else {
    ctx.moveTo(-len * 0.48, 0);
    ctx.quadraticCurveTo(-len * 0.1, -h, len * 0.3, -h * 0.72);
    ctx.quadraticCurveTo(len * 0.55, -h * 0.25, len * 0.55, 0);
    ctx.quadraticCurveTo(len * 0.55, h * 0.25, len * 0.3, h * 0.72);
    ctx.quadraticCurveTo(-len * 0.1, h, -len * 0.48, 0);
  }
  ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -h * 0.78);
  ctx.quadraticCurveTo(len * 0.02, -h * (sp.shape === "deep" ? 1.75 : 1.35), len * 0.22, -h * 0.7);
  ctx.quadraticCurveTo(0, -h * 0.95, -len * 0.18, -h * 0.78);
  ctx.fill();
  ctx.globalAlpha = alpha * 0.85;
  ctx.beginPath();
  ctx.moveTo(len * 0.12, h * 0.25);
  ctx.quadraticCurveTo(len * 0.0, h * 1.05, -len * 0.16, h * 0.95);
  ctx.quadraticCurveTo(-len * 0.02, h * 0.45, len * 0.12, h * 0.25);
  ctx.fill();
  ctx.globalAlpha = alpha;
  // pattern, clipped to a body-ish ellipse
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, len * 0.5, h * 0.92, 0, 0, Math.PI * 2);
  ctx.clip();
  if (sp.pattern === "spots" || sp.pattern === "glow") {
    ctx.fillStyle = sp.pattern === "glow" ? sp.fin : "rgba(30,40,50,0.35)";
    const dots = [[-0.3, -0.3], [-0.12, 0.15], [0.05, -0.45], [0.16, 0.3], [-0.38, 0.25], [0.28, -0.15]];
    for (const [dx, dy] of dots) {
      ctx.beginPath();
      ctx.arc(len * dx, h * dy, len * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === "bands" || sp.pattern === "stripes") {
    ctx.fillStyle = "rgba(25,35,30,0.38)";
    const n = sp.pattern === "bands" ? 4 : 2;
    for (let i = 0; i < n; i++) {
      const bx = len * (-0.32 + i * (0.62 / n));
      ctx.save(); ctx.translate(bx, 0); ctx.rotate(0.18);
      ctx.fillRect(-len * 0.035, -h, len * 0.07, h * 2);
      ctx.restore();
    }
  }
  // gill curve + lateral shine
  ctx.strokeStyle = "rgba(20,30,40,0.35)";
  ctx.lineWidth = Math.max(1.5, len * 0.016);
  ctx.beginPath();
  ctx.arc(len * 0.22, 0, h * 0.72, -1.1, 1.1);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, -h * 0.18);
  ctx.quadraticCurveTo(0, -h * 0.42, len * 0.42, -h * 0.12);
  ctx.stroke();
  ctx.restore();
  // catfish whiskers
  if (sp.shape === "cat") {
    ctx.strokeStyle = sp.belly;
    ctx.lineWidth = Math.max(1.5, len * 0.014);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.5, h * 0.18 * s);
      ctx.quadraticCurveTo(len * 0.78, h * 0.5 * s, len * 0.92, h * 0.28 * s);
      ctx.stroke();
    }
  }
  // eye + mouth
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(len * 0.38, -h * 0.22, len * 0.05, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#14202c";
  ctx.beginPath(); ctx.arc(len * 0.4, -h * 0.22, len * 0.028, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(20,30,40,0.6)";
  ctx.lineWidth = Math.max(1.5, len * 0.015);
  ctx.beginPath();
  ctx.arc(len * 0.5, h * 0.08, len * 0.055, 0.4, 2.2);
  ctx.stroke();
  ctx.restore();
}

// The angler: hat, scarf, coat, bent rod. Returns the rod tip position.
export function drawAngler(ctx, x, y, t, rodBend, charging) {
  const bob = Math.sin(t * 1.6) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  // legs + boots
  ctx.strokeStyle = "#33415c"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-14, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -52); ctx.lineTo(20, 0); ctx.stroke();
  ctx.fillStyle = "#5a3d26";
  ctx.fillRect(-26, -6, 24, 8); ctx.fillRect(10, -6, 26, 8);
  // coat
  const coat = ctx.createLinearGradient(0, -130, 0, -40);
  coat.addColorStop(0, "#c9542e"); coat.addColorStop(1, "#9c3a20");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-20, -46); ctx.quadraticCurveTo(-26, -108, -8, -126);
  ctx.lineTo(16, -126); ctx.quadraticCurveTo(28, -100, 24, -46);
  ctx.quadraticCurveTo(2, -36, -20, -46); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f2c14e"; ctx.fillRect(-3, -122, 7, 72); // coat trim
  // scarf fluttering
  ctx.strokeStyle = "#2e7d8c"; ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-6, -122);
  ctx.quadraticCurveTo(-34, -116 + Math.sin(t * 3.1) * 5, -52, -100 + Math.sin(t * 2.3) * 8);
  ctx.stroke();
  // head + hat
  ctx.fillStyle = "#f0c297";
  ctx.beginPath(); ctx.arc(4, -142, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#24344d";
  ctx.beginPath(); ctx.ellipse(4, -154, 27, 7, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -156, 16, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#f2c14e"; ctx.fillRect(-12, -160, 32, 5);
  ctx.fillStyle = "#14202c";
  ctx.beginPath(); ctx.arc(13, -142, 2.4, 0, Math.PI * 2); ctx.fill();
  // arms to rod grip
  const gripX = 44, gripY = -104 - (charging ? 14 : 0);
  ctx.strokeStyle = "#b34a28"; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(14, -114); ctx.quadraticCurveTo(34, -100, gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -102); ctx.quadraticCurveTo(28, -86, gripX - 12, gripY + 16); ctx.stroke();
  ctx.fillStyle = "#f0c297";
  ctx.beginPath(); ctx.arc(gripX, gripY, 7, 0, Math.PI * 2); ctx.fill();
  // rod: quadratic curve, tip pulled down by tension bend (0..1)
  const tipX = gripX + 215 - rodBend * 55;
  const tipY = gripY - 118 + rodBend * 88 + (charging ? 26 : 0);
  const midX = gripX + 120, midY = gripY - 96 + rodBend * 30 + (charging ? 18 : 0);
  ctx.strokeStyle = "#6e4a2a"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(gripX - 22, gripY + 22);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  ctx.strokeStyle = "#a67c4a"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(gripX, gripY);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  // reel
  ctx.fillStyle = "#c9a227";
  ctx.beginPath(); ctx.arc(gripX - 6, gripY + 14, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7a5f14";
  ctx.beginPath(); ctx.arc(gripX - 6, gripY + 14, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return { x: x + tipX, y: y + bob + tipY };
}
