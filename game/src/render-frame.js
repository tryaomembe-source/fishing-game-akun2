// render-frame.js — composites one frame: sky/shore, water, visible fish,
// pier + angler, line/bobber/hooked fish, particles, then HUD and panels.

import { drawAngler, drawSpeciesFish } from "./angler-and-fish-art.js";
import {
  drawBanner, drawBaitBar, drawChargeMeter, drawEndCard, drawLedgerPanel,
  drawQuestCard, drawShopPanel, drawSpotTabs, drawTensionGauge,
  drawTitleTutorial, drawTopHud,
} from "./hud-and-panels.js";
import { H, SURFACE, W, drawPier, drawSkyAndShore, drawVignette, drawWater } from "./painted-scene.js";
import { BAITS } from "./species-and-gear.js";

const ANGLER_X = 308;
const ANGLER_Y = SURFACE - 34;

function drawLineAndBobber(ctx, g, tip) {
  if (!g.bobber) {
    // idle: lure dangling from the rod tip
    const lx = tip.x + Math.sin(g.t * 1.8) * 8, ly = tip.y + 74;
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.fillStyle = BAITS[g.baitIndex].color;
    ctx.beginPath(); ctx.arc(lx, ly + 6, 7, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const b = g.bobber;
  const sag = g.mode === "fight" ? (1 - g.tension) * 90 : 60;
  ctx.strokeStyle = g.mode === "fight" && g.tension > 0.85 ? "#ff8a7a" : "rgba(255,255,255,0.85)";
  ctx.lineWidth = g.mode === "fight" ? 2.4 : 1.7;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, b.y) + sag, b.x, b.y);
  ctx.stroke();
  if (g.mode !== "caught") {
    // bobber: red/white, bait-coloured glow at night
    ctx.fillStyle = "#e5483c";
    ctx.beginPath(); ctx.arc(b.x, b.y, 10, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#f8f4e8";
    ctx.beginPath(); ctx.arc(b.x, b.y, 10, 0, Math.PI); ctx.fill();
    ctx.fillStyle = BAITS[g.baitIndex].color;
    ctx.fillRect(b.x - 2, b.y - 20, 4, 12);
    if (g.biteStage === "bite") {
      ctx.fillStyle = "#ffd23c";
      ctx.font = '900 54px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = "center";
      ctx.strokeStyle = "#7a2c10"; ctx.lineWidth = 7;
      ctx.strokeText("!", b.x, b.y - 44);
      ctx.fillText("!", b.x, b.y - 44);
    } else if (g.biteStage === "nibble") {
      ctx.fillStyle = "rgba(255,233,176,0.95)";
      ctx.font = '700 22px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("…nibble…", b.x, b.y - 36);
    }
  }
}

function drawCaughtLeap(ctx, g) {
  const c = g.caughtFish;
  if (!c) return;
  const f = Math.min(1, c.t / 1.15);
  const x = 590 + f * 130;
  const y = SURFACE - 30 - Math.sin(f * Math.PI) * 92;
  const angle = Math.cos(f * Math.PI) * -0.72;
  drawSpeciesFish(ctx, c.sp, x, y, 96 + c.sp.size * 46, angle, g.t * 16);
}

export function renderFrame(ctx, g) {
  const view = { t: g.t, phase: g.phase, weather: g.weather, dayFrac: g.dayFrac };
  drawSkyAndShore(ctx, view);
  drawWater(ctx, view);
  // visible ambient fish — reading them is the game
  for (const f of g.ambientFish) {
    const len = 34 + f.sp.size * 38;
    ctx.save();
    if (f.dir < 0) { ctx.translate(f.x, f.y); ctx.scale(-1, 1); ctx.translate(-f.x, -f.y); }
    drawSpeciesFish(ctx, f.sp, f.x, f.y, len, Math.sin(g.t * 2 + f.phase) * 0.06, f.phase, 0.92);
    ctx.restore();
  }
  // the fish that is reading YOUR bait, circled so the player can read it back
  if (g.hooked && (g.mode === "waiting" || g.mode === "fight")) {
    const h = g.hooked;
    const len = 66 + h.sp.size * 62;
    ctx.strokeStyle = "rgba(255,217,138,0.55)";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.ellipse(h.x, h.y, len * 0.72, len * 0.4, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.save();
    if (h.dir < 0) { ctx.translate(h.x, h.y); ctx.scale(-1, 1); ctx.translate(-h.x, -h.y); }
    drawSpeciesFish(ctx, h.sp, h.x, h.y, len, h.dir * 0.05, h.phase);
    ctx.restore();
    ctx.fillStyle = "rgba(255,233,176,0.96)";
    ctx.font = '700 17px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = "center";
    ctx.strokeStyle = "rgba(10,24,42,0.8)"; ctx.lineWidth = 5;
    const tag = g.mode === "fight" ? `${h.sp.name} — fighting!` : `${h.sp.name} is circling…`;
    ctx.strokeText(tag, h.x, h.y + len * 0.52);
    ctx.fillText(tag, h.x, h.y + len * 0.52);
  }
  // ripples + particles
  for (const r of g.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - r.age / 1.1)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
  }
  drawPier(ctx, view);
  const bend = g.mode === "fight" ? g.tension : g.mode === "charging" ? 0.35 + g.charge * 0.4 : g.mode === "caught" ? 0.55 : 0.12;
  const tip = drawAngler(ctx, ANGLER_X, ANGLER_Y, g.t, bend, g.mode === "charging");
  drawLineAndBobber(ctx, g, tip);
  if (g.mode === "caught") drawCaughtLeap(ctx, g);
  for (const p of g.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawVignette(ctx);

  // HUD + panels (kept out of the water where possible)
  drawTopHud(ctx, g);
  if (g.mode !== "title") {
    if (!g.shopOpen) drawQuestCard(ctx, g);
    if (!g.shopOpen && (g.mode === "idle" || g.mode === "charging" || g.mode === "waiting")) drawSpotTabs(ctx, g);
    drawBaitBar(ctx, g);
  }
  if (g.mode === "charging") drawChargeMeter(ctx, g);
  if (g.mode === "fight") drawTensionGauge(ctx, g);
  if (g.shopOpen) {
    drawLedgerPanel(ctx, g, false);
    drawShopPanel(ctx, g);
  } else if (g.mode === "caught" || g.mode === "fight") {
    drawLedgerPanel(ctx, g, true);
  }
  drawBanner(ctx, g);
  if (g.mode === "title") drawTitleTutorial(ctx, g);
  if (g.mode === "end") drawEndCard(ctx, g);
  if (g.mode === "idle" && !g.shopOpen) {
    ctx.fillStyle = "rgba(255,240,210,0.95)";
    ctx.font = '700 19px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = "center";
    ctx.strokeStyle = "rgba(10,24,42,0.85)"; ctx.lineWidth = 6;
    const hint = "Hold SPACE / mouse to charge · Q/W/E spot · 1-4 bait · B shop";
    ctx.strokeText(hint, W / 2 + 190, H - 104);
    ctx.fillText(hint, W / 2 + 190, H - 104);
  }
}
