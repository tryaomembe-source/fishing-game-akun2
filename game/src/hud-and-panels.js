// hud-and-panels.js — readable HUD kept out of the water: day clock, coins,
// catch count, combo, quest card, bait bar, tension gauge, the catch ledger
// and the tackle shop that together show what the day was worth.

import { BAITS, PHASES, QUESTS, SPOTS, SPECIES, UPGRADES, WEATHERS, WIN_COINS } from "./species-and-gear.js";
import { drawSpeciesFish } from "./angler-and-fish-art.js";
import { W } from "./painted-scene.js";

export function panel(ctx, x, y, w, h, r = 14, fill = "rgba(10,24,42,0.78)") {
  ctx.fillStyle = fill;
  ctx.strokeStyle = "rgba(255,214,140,0.5)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill(); ctx.stroke();
}

function text(ctx, s, x, y, size, color = "#f4ecd8", align = "left", weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
}

export function drawTopHud(ctx, g) {
  panel(ctx, 18, 16, 560, 64);
  const mins = Math.max(0, Math.ceil(g.timeLeft));
  const weatherName = WEATHERS[g.weather].replace(" shower", "");
  text(ctx, `☀ ${PHASES[g.phase]} · ${weatherName}`, 38, 44, 20, "#ffd98a");
  text(ctx, `Day ends in ${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, "0")}`, 38, 70, 17, "#cfe3ee", "left", 600);
  // day progress bar with phase ticks
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath(); ctx.roundRect(252, 56, 300, 10, 5); ctx.fill();
  ctx.fillStyle = "#ffb347";
  ctx.beginPath(); ctx.roundRect(252, 56, 300 * g.dayFrac, 10, 5); ctx.fill();
  for (let i = 1; i < 4; i++) { ctx.fillStyle = "#0b1c30"; ctx.fillRect(252 + i * 75 - 1, 56, 2, 10); }
  text(ctx, "goal " + WIN_COINS + " coins or the Monarch", 552, 44, 14, "#9fc4d8", "right", 600);

  panel(ctx, W - 452, 16, 434, 64);
  text(ctx, `🪙 ${g.coins}`, W - 428, 46, 27, "#ffd23c");
  text(ctx, `🐟 caught ${g.caughtCount}`, W - 428, 72, 17, "#cfe3ee", "left", 600);
  text(ctx, `best ${g.bestKg ? g.bestKg.toFixed(1) + " kg" : "—"}`, W - 262, 72, 17, "#cfe3ee", "left", 600);
  const comboColor = g.combo >= 3 ? "#ff9a3c" : g.combo > 1 ? "#ffd98a" : "#8aa6ba";
  text(ctx, `combo x${g.combo.toFixed(1)}`, W - 44, 46, 24, comboColor, "right");
  text(ctx, g.streak > 1 ? `${g.streak} in a row!` : "build a combo", W - 44, 72, 15, "#9fc4d8", "right", 600);
}

export function drawQuestCard(ctx, g) {
  panel(ctx, 18, 92, 300, 118);
  text(ctx, "★ DAILY QUESTS", 36, 118, 16, "#ffd98a");
  QUESTS.forEach((q, i) => {
    const done = g.questDone[q.id];
    const prog = g.questProgress(q.id);
    text(ctx, `${done ? "✓" : "○"} ${q.name}`, 36, 144 + i * 24, 16, done ? "#8fe3a8" : "#f4ecd8", "left", 600);
    text(ctx, done ? `+${q.reward}` : `${prog}/${q.target} · +${q.reward}🪙`, 300, 144 + i * 24, 14, "#9fc4d8", "right", 600);
  });
}

export function drawBaitBar(ctx, g) {
  const bw = 196, x0 = (W - bw * 4 - 36) / 2, y = 716;
  BAITS.forEach((b, i) => {
    const x = x0 + i * (bw + 12);
    const active = g.baitIndex === i;
    panel(ctx, x, y, bw, 66, 12, active ? "rgba(94,58,16,0.92)" : "rgba(10,24,42,0.78)");
    if (active) { ctx.strokeStyle = "#ffd23c"; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x, y, bw, 66, 12); ctx.stroke(); }
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.arc(x + 28, y + 30, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath(); ctx.arc(x + 24, y + 26, 4, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${b.key} ${b.name}`, x + 50, y + 28, 17, active ? "#ffe9b0" : "#f4ecd8");
    text(ctx, b.cost ? `${b.cost}🪙/cast · ${b.blurb}` : `free · ${b.blurb}`, x + 50, y + 50, 13, "#9fc4d8", "left", 600);
  });
}

export function drawSpotTabs(ctx, g) {
  const bw = 210, x0 = (W - bw * 3 - 24) / 2, y = 92;
  SPOTS.forEach((s, i) => {
    const x = x0 + i * (bw + 12);
    const active = g.spotIndex === i;
    panel(ctx, x, y, bw, 46, 12, active ? "rgba(20,70,80,0.92)" : "rgba(10,24,42,0.66)");
    if (active) { ctx.strokeStyle = "#7fe7d2"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.roundRect(x, y, bw, 46, 12); ctx.stroke(); }
    text(ctx, `${"QWE"[i]} ${s.name}`, x + bw / 2, y + 21, 16, active ? "#d8fff4" : "#cfe3ee", "center");
    text(ctx, s.hint, x + bw / 2, y + 39, 13, "#9fc4d8", "center", 600);
  });
}

export function drawTensionGauge(ctx, g) {
  const x = W / 2 - 230, y = 150, w = 460;
  panel(ctx, x - 18, y - 34, w + 36, 92);
  const label = g.fightSpecies ? `⚔ ${g.fightSpecies.name} — ${g.fightKg.toFixed(1)} kg` : "⚔ FIGHT";
  text(ctx, label, x, y - 10, 19, "#ffe9b0", "left");
  // gauge: slack | green zone | danger
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#5a7d9e"); grad.addColorStop(0.32, "#57c46a");
  grad.addColorStop(0.68, "#a8d94e"); grad.addColorStop(0.85, "#ffb347"); grad.addColorStop(1, "#e5483c");
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, w, 22, 11); ctx.fill();
  const nx = x + Math.min(1, Math.max(0, g.tension)) * w;
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.moveTo(nx, y - 8); ctx.lineTo(nx - 9, y - 20); ctx.lineTo(nx + 9, y - 20); ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2.5, y - 4, 5, 30);
  text(ctx, "slack = escape", x, y + 44, 13, "#9fc4d8", "left", 600);
  text(ctx, "HOLD reel · release on runs · A/D", W / 2 + 30, y + 44, 14, "#f4ecd8", "center", 600);
  text(ctx, "SNAP!", x + w, y + 44, 13, "#ff8a7a", "right");
  // fish stamina + distance
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath(); ctx.roundRect(x, y + 52, w, 8, 4); ctx.fill();
  ctx.fillStyle = "#7fe7d2";
  ctx.beginPath(); ctx.roundRect(x, y + 52, w * (1 - g.fishStamina), 8, 4); ctx.fill();
}

export function drawChargeMeter(ctx, g) {
  const x = 330, y = 300, w = 300;
  panel(ctx, x - 16, y - 36, w + 32, 84);
  text(ctx, "CAST POWER — release in the gold!", x + w / 2, y - 12, 16, "#ffe9b0", "center");
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath(); ctx.roundRect(x, y, w, 22, 11); ctx.fill();
  ctx.fillStyle = "#ffd23c";
  ctx.beginPath(); ctx.roundRect(x + w * 0.62, y, w * 0.2, 22, 8); ctx.fill();
  ctx.fillStyle = "#ff9a3c";
  ctx.beginPath(); ctx.roundRect(x, y, w * g.charge, 22, 11); ctx.fill();
  text(ctx, SPOTS[g.spotIndex].name, x + w / 2, y + 42, 14, "#9fc4d8", "center", 600);
}

export function drawLedgerPanel(ctx, g, compact = false) {
  const x = compact ? W - 330 : W / 2 - 470;
  const y = compact ? 150 : 120;
  const w = compact ? 312 : 430;
  const rows = compact ? 5 : 8;
  panel(ctx, x, y, w, 58 + rows * 34);
  text(ctx, "▤ CATCH LEDGER", x + 20, y + 32, 18, "#ffd98a");
  text(ctx, `worth ${g.earned}🪙`, x + w - 20, y + 32, 16, "#ffd23c", "right");
  const entries = g.ledger.slice(-rows).reverse();
  if (!entries.length) text(ctx, "No catches yet — cast into the glass water!", x + 20, y + 68, 15, "#9fc4d8", "left", 600);
  entries.forEach((e, i) => {
    const ry = y + 62 + i * 34;
    const sp = SPECIES.find((s) => s.id === e.speciesId);
    if (sp) drawSpeciesFish(ctx, sp, x + 40, ry - 6, 56, 0, g.t * 6 + i);
    text(ctx, e.name, x + 82, ry, 15, "#f4ecd8", "left", 600);
    text(ctx, `${e.kg.toFixed(1)}kg +${e.coins}🪙`, x + w - 16, ry, 15, "#ffd23c", "right");
  });
}

export function drawShopPanel(ctx, g) {
  panel(ctx, W / 2 + 24, 120, 446, 452, 16, "rgba(16,20,44,0.92)");
  const x = W / 2 + 24;
  text(ctx, "🎣 TACKLE SHOP  (B to close)", x + 22, 152, 20, "#ffd98a");
  text(ctx, `🪙 ${g.coins}`, x + 424, 152, 20, "#ffd23c", "right");
  UPGRADES.forEach((u, i) => {
    const y = 170 + i * 66;
    const lvl = g.upgrades[u.id];
    panel(ctx, x + 16, y, 414, 62, 12, "rgba(255,255,255,0.07)");
    text(ctx, `${i + 5}. ${u.name}`, x + 32, y + 26, 17, "#f4ecd8");
    text(ctx, u.blurb, x + 32, y + 48, 13, "#9fc4d8", "left", 600);
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p < lvl ? "#ffd23c" : "rgba(255,255,255,0.2)";
      ctx.beginPath(); ctx.arc(x + 300 + p * 22, y + 24, 7, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, lvl >= 3 ? "MAX" : `${u.costs[lvl]}🪙`, x + 414, y + 50, 16, lvl >= 3 ? "#8fe3a8" : "#ffd23c", "right");
  });
  const y = 170 + 4 * 66 + 2;
  text(ctx, "Species logged: " + g.speciesLogged.size + " / " + SPECIES.length, x + 22, y + 22, 16, "#cfe3ee", "left", 600);
  SPECIES.forEach((s, i) => {
    const sx = x + 40 + (i % 6) * 68, sy = y + 52 + Math.floor(i / 6) * 34;
    const got = g.speciesLogged.has(s.id);
    drawSpeciesFish(ctx, s, sx, sy, 54, 0, g.t * 5 + i, got ? 1 : 0.22);
    if (!got) text(ctx, "?", sx, sy + 6, 16, "#8aa6ba", "center");
  });
}

export function drawBanner(ctx, g) {
  if (!g.banner || g.t > g.banner.until) return;
  const a = Math.min(1, (g.banner.until - g.t) * 2);
  ctx.globalAlpha = a;
  panel(ctx, W / 2 - 330, 196, 660, 74, 16, "rgba(12,30,52,0.88)");
  text(ctx, g.banner.title, W / 2, 228, 27, "#ffe9b0", "center");
  if (g.banner.sub) text(ctx, g.banner.sub, W / 2, 256, 16, "#cfe3ee", "center", 600);
  ctx.globalAlpha = 1;
}

export function drawTitleTutorial(ctx, g) {
  panel(ctx, W / 2 - 400, 128, 800, 430, 22, "rgba(8,20,40,0.82)");
  text(ctx, "GLASSWATER LEDGER", W / 2, 196, 52, "#ffd98a", "center");
  text(ctx, "One lantern-lit day. Fish you can see. A ledger to fill.", W / 2, 230, 19, "#cfe3ee", "center", 600);
  const lines = [
    ["🎯 GOAL", `Earn ${WIN_COINS} coins — or land the Emberfin Monarch — before dark.`],
    ["🎣 CAST", "Hold SPACE / mouse to charge, release in the gold zone."],
    ["👀 READ", "Fish swim visibly under the glass water. Match bait + spot + hour."],
    ["❗ BITE", "Nibbles telegraph… press on the ! — not before, not late."],
    ["⚔ FIGHT", "Hold to reel, release when it runs, steer A/D, mind the tension."],
    ["📒 LEDGER", "Quests, combo and the tackle shop (B) grow the day's worth."],
  ];
  lines.forEach(([k, v], i) => {
    text(ctx, k, W / 2 - 356, 282 + i * 40, 18, "#ffd98a");
    text(ctx, v, W / 2 - 196, 282 + i * 40, 17, "#f4ecd8", "left", 600);
  });
  const pulse = 0.75 + Math.sin(g.t * 4) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, "Press SPACE or click to start the day", W / 2, 532, 22, "#7fe7d2", "center");
  ctx.globalAlpha = 1;
}

export function drawEndCard(ctx, g) {
  panel(ctx, W / 2 - 360, 170, 720, 380, 22, "rgba(8,20,40,0.9)");
  text(ctx, g.won ? "🏆 A LEGENDARY DAY!" : "🌙 THE LANTERNS DIM…", W / 2, 240, 40, g.won ? "#ffd23c" : "#cfe3ee", "center");
  text(ctx, g.won ? g.winReason : `You earned ${g.earned} of ${WIN_COINS} coins. The cove keeps its secrets… tonight.`,
    W / 2, 282, 18, "#f4ecd8", "center", 600);
  const stats = [
    ["Fish caught", String(g.caughtCount)],
    ["Species logged", `${g.speciesLogged.size} / ${SPECIES.length}`],
    ["Heaviest catch", g.bestKg ? g.bestKg.toFixed(1) + " kg" : "—"],
    ["Day's worth", g.earned + " coins"],
    ["Best combo", "x" + g.bestCombo.toFixed(1)],
  ];
  stats.forEach(([k, v], i) => {
    text(ctx, k, W / 2 - 220, 336 + i * 38, 19, "#9fc4d8", "left", 600);
    text(ctx, v, W / 2 + 220, 336 + i * 38, 19, "#ffe9b0", "right");
  });
  text(ctx, "Press R for a new day", W / 2, 536, 20, "#7fe7d2", "center");
}
