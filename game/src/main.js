// main.js — boots Glasswater Ledger, wires keyboard + mouse, runs the
// fixed-step loop, and honours ?shot=cover|fight|ledger|title for the
// deterministic screenshots the entry is judged by.

import { GlasswaterGame } from "./fishing-game.js";
import { LanternAudio } from "./procedural-audio.js";
import { renderFrame } from "./render-frame.js";

const canvas = document.getElementById("glasswater-canvas");
const ctx = canvas.getContext("2d");
const game = new GlasswaterGame(new LanternAudio());

const shot = new URLSearchParams(location.search).get("shot");
if (shot) game.setupShot(shot);

let spaceDown = false;
window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    if (!spaceDown) { spaceDown = true; game.press(); }
    return;
  }
  if (event.code === "KeyA" || event.code === "KeyD" ||
      event.code === "ArrowLeft" || event.code === "ArrowRight") {
    game.key(event.code);
    return;
  }
  if (!event.repeat) game.key(event.code);
});
window.addEventListener("keyup", (event) => {
  if (event.code === "Space") { spaceDown = false; game.release(); return; }
  game.keyUp(event.code);
});

canvas.addEventListener("pointerdown", (event) => {
  canvas.setPointerCapture(event.pointerId);
  game.press();
});
canvas.addEventListener("pointerup", () => game.release());
canvas.addEventListener("pointercancel", () => game.release());

let last = performance.now();
let accumulator = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shot) {
    accumulator += dt;
    const step = 1 / 120;
    while (accumulator >= step) {
      game.update(step);
      accumulator -= step;
    }
  }
  renderFrame(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
