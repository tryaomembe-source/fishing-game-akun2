// fishing-game.js — Glasswater Ledger core loop: charge-cast into a chosen
// spot, read the visible fish circling your bobber, strike on the bite,
// then a tension fight you steer — all inside one 180-second lantern day.

import {
  BAITS, DAY_SECONDS, QUESTS, SPOTS, SPECIES, UPGRADES, WIN_COINS,
  pickSpecies, speciesById,
} from "./species-and-gear.js";
import { SURFACE, W } from "./painted-scene.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class GlasswaterGame {
  constructor(audio) {
    this.audio = audio;
    this.reset(20261214);
    this.mode = "title";
  }

  reset(seed) {
    this.rng = mulberry32(seed);
    this.t = 0;
    this.mode = "idle";
    this.timeLeft = DAY_SECONDS;
    this.coins = 40;
    this.earned = 0;
    this.caughtCount = 0;
    this.bestKg = 0;
    this.combo = 1;
    this.bestCombo = 1;
    this.streak = 0;
    this.baitIndex = 1;
    this.spotIndex = 1;
    this.upgrades = { rod: 0, reel: 0, lure: 0, lantern: 0 };
    this.ledger = [];
    this.speciesLogged = new Set();
    this.questDone = {};
    this.shopOpen = false;
    this.banner = null;
    this.charge = 0;
    this.chargeDir = 1;
    this.bobber = null;
    this.hooked = null;
    this.fightSpecies = null;
    this.fightKg = 0;
    this.tension = 0.45;
    this.fishDist = 1;
    this.fishStamina = 1;
    this.fishDir = 1;
    this.runTimer = 0;
    this.slackTimer = 0;
    this.waitTimer = 0;
    this.biteStage = "none"; // none | nibble | bite
    this.biteTimer = 0;
    this.nibblesLeft = 0;
    this.caughtFish = null;
    this.caughtTimer = 0;
    this.won = false;
    this.winReason = "";
    this.weather = 0;
    this.lastPhase = 0;
    this.steer = 0;
    this.reeling = false;
    this.particles = [];
    this.ripples = [];
    this.ambientFish = [];
    for (let i = 0; i < 11; i++) this.spawnAmbient(true);
    this.say("A new day on Glasswater", "Hold SPACE to charge your cast — read the fish below!");
  }

  get dayFrac() { return 1 - this.timeLeft / DAY_SECONDS; }
  get phase() { return Math.min(3, Math.floor(this.dayFrac * 4)); }
  get bait() { return BAITS[this.baitIndex]; }
  get spot() { return SPOTS[this.spotIndex]; }

  say(title, sub = "", secs = 3.2) {
    this.banner = { title, sub, until: this.t + secs };
  }

  spawnAmbient(anywhere = false) {
    const sp = SPECIES[Math.floor(this.rng() * 9)];
    const dir = this.rng() < 0.5 ? 1 : -1;
    const slot = this.ambientFish.length;
    this.ambientFish.push({
      sp, dir,
      x: anywhere ? 500 + ((slot * 173 + this.rng() * 90) % 720) : dir > 0 ? 440 : W + 60,
      y: SURFACE + 48 + ((slot * 67 + this.rng() * 40) % 205),
      speed: 22 + this.rng() * 40,
      phase: this.rng() * 9,
    });
  }

  splash(x, y, n = 26, power = 1) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (this.rng() - 0.5) * 1.7;
      const v = (90 + this.rng() * 190) * power;
      this.particles.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        life: 0.55 + this.rng() * 0.5, age: 0,
        r: 2 + this.rng() * 3.4, color: "rgba(220,245,255,0.9)",
      });
    }
    this.ripples.push({ x, y: SURFACE + 4, r: 6, age: 0 });
  }

  sparkle(x, y, color = "#ffd23c", n = 18) {
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2, v = 40 + this.rng() * 130;
      this.particles.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50,
        life: 0.7 + this.rng() * 0.5, age: 0, r: 2 + this.rng() * 2.6, color,
      });
    }
  }

  questProgress(id) {
    if (id === "variety") return Math.min(5, this.speciesLogged.size);
    if (id === "heavy") return this.bestKg > 4 ? 1 : 0;
    if (id === "combo") return this.bestCombo >= 2 ? 1 : 0;
    return 0;
  }

  checkQuests() {
    for (const q of QUESTS) {
      if (!this.questDone[q.id] && this.questProgress(q.id) >= q.target) {
        this.questDone[q.id] = true;
        this.coins += q.reward;
        this.earned += q.reward;
        this.audio.questFanfare();
        this.say(`★ Quest complete: ${q.name}`, `+${q.reward} coins in the ledger`);
      }
    }
  }

  // ---- input -------------------------------------------------------------
  press() {
    this.audio.wake();
    if (this.mode === "title") { this.mode = "idle"; return; }
    if (this.mode === "end") return;
    if (this.shopOpen) return;
    if (this.mode === "idle") {
      this.mode = "charging";
      this.charge = 0; this.chargeDir = 1;
    } else if (this.mode === "waiting") {
      this.strike();
    } else if (this.mode === "fight") {
      this.reeling = true;
    }
  }

  release() {
    if (this.mode === "charging") this.cast();
    this.reeling = false;
  }

  key(code) {
    this.audio.wake();
    if (code === "Space") { this.press(); return; }
    if (code === "KeyR" && (this.mode === "end" || this.mode === "title")) {
      this.reset((Math.random() * 1e9) | 0); return;
    }
    if (this.mode === "title") { this.mode = "idle"; return; }
    if (code === "KeyB" && (this.mode === "idle" || this.shopOpen)) {
      this.shopOpen = !this.shopOpen; return;
    }
    if (this.shopOpen) {
      const idx = ["Digit5", "Digit6", "Digit7", "Digit8"].indexOf(code);
      if (idx >= 0) this.buyUpgrade(UPGRADES[idx].id);
      return;
    }
    const baitIdx = ["Digit1", "Digit2", "Digit3", "Digit4"].indexOf(code);
    if (baitIdx >= 0 && this.mode === "idle") { this.baitIndex = baitIdx; return; }
    const spotIdx = ["KeyQ", "KeyW", "KeyE"].indexOf(code);
    if (spotIdx >= 0 && this.mode === "idle") { this.spotIndex = spotIdx; return; }
    if (code === "KeyA" || code === "ArrowLeft") this.steer = -1;
    if (code === "KeyD" || code === "ArrowRight") this.steer = 1;
  }

  keyUp(code) {
    if (code === "Space") this.release();
    if (code === "KeyA" || code === "ArrowLeft" || code === "KeyD" || code === "ArrowRight") this.steer = 0;
  }

  buyUpgrade(id) {
    const u = UPGRADES.find((x) => x.id === id);
    const lvl = this.upgrades[id];
    if (!u || lvl >= 3 || this.coins < u.costs[lvl]) return;
    this.coins -= u.costs[lvl];
    this.upgrades[id]++;
    this.audio.buyClink();
    this.say(`${u.name} Lv${this.upgrades[id]}`, u.blurb, 2.2);
  }

  // ---- casting / waiting / bite -------------------------------------------
  cast() {
    let bait = this.bait;
    if (this.coins < bait.cost) {
      this.baitIndex = 0; bait = this.bait;
      this.say("Out of coins for that bait", "Crumb it is — earn more from the ledger", 2.4);
    }
    this.coins -= bait.cost;
    const gold = this.charge > 0.62 && this.charge < 0.82;
    const reach = 0.34 + this.charge * 0.6 + this.upgrades.rod * 0.035;
    const targetX = Math.min(1190, 470 + reach * 760 + (this.spotIndex - 1) * 60);
    this.bobber = { x: 560, y: 300, tx: targetX, ty: SURFACE + 2, fly: 0, gold };
    this.mode = "casting";
    this.audio.castWhoosh(this.charge);
    if (gold) this.say("✦ Perfect cast!", "Gold-zone landing — rare fish notice", 2);
  }

  landBobber() {
    this.bobber.x = this.bobber.tx;
    this.bobber.y = SURFACE + 2;
    this.splash(this.bobber.x, SURFACE, 22, 0.9);
    this.audio.splash(false);
    const sp = pickSpecies(this.rng, this.bait.id, this.spot.id, this.phase, this.weather, this.upgrades.lantern);
    this.hooked = {
      sp,
      x: this.bobber.x + (this.rng() < 0.5 ? -260 : 260),
      y: SURFACE + 60 + this.spot.depth * 190 + this.rng() * 40,
      dir: 1, phase: this.rng() * 9,
    };
    const lureBonus = 1 - this.upgrades.lure * 0.14;
    this.waitTimer = (1.5 + this.rng() * 2.6) * lureBonus * (this.bobber.gold ? 0.62 : 1);
    this.biteStage = "none";
    this.nibblesLeft = 1 + Math.floor(this.rng() * 3);
    this.mode = "waiting";
  }

  strike() {
    if (this.biteStage === "bite") {
      const sp = this.hooked.sp;
      this.fightSpecies = sp;
      this.fightKg = sp.kg[0] + this.rng() * (sp.kg[1] - sp.kg[0]);
      this.tension = 0.5;
      this.fishDist = 0.72 + this.spot.depth * 0.28;
      this.fishStamina = 1;
      this.fishDir = this.rng() < 0.5 ? -1 : 1;
      this.runTimer = 1.4;
      this.slackTimer = 0;
      this.mode = "fight";
      this.audio.hookSet();
      this.splash(this.bobber.x, SURFACE, 34, 1.25);
      this.say(`❗ Hooked: ${sp.name}!`, "Hold to reel — release when it runs!", 2.4);
    } else {
      this.audio.splash(false);
      this.splash(this.bobber.x, SURFACE, 16, 0.8);
      this.say("Spooked it!", "Wait for the ! — nibbles are only a tease", 2.2);
      this.breakCombo();
      this.toIdle();
    }
  }

  breakCombo() {
    this.combo = 1;
    this.streak = 0;
  }

  toIdle() {
    this.mode = "idle";
    this.bobber = null;
    this.hooked = null;
    this.fightSpecies = null;
    this.reeling = false;
  }

  landFish() {
    const sp = this.fightSpecies;
    const kg = this.fightKg;
    const pay = Math.round(sp.coins * (0.75 + kg / sp.kg[1] * 0.6) * this.combo);
    this.coins += pay;
    this.earned += pay;
    this.caughtCount++;
    this.bestKg = Math.max(this.bestKg, kg);
    this.speciesLogged.add(sp.id);
    this.ledger.push({ speciesId: sp.id, name: sp.name, kg, coins: pay });
    this.streak++;
    this.combo = Math.min(3.2, 1 + this.streak * 0.22);
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.caughtFish = { sp, kg, pay, x: 470, y: SURFACE - 40, t: 0 };
    this.caughtTimer = 1.7;
    this.mode = "caught";
    this.audio.splash(true);
    this.audio.coinChime(this.streak);
    this.splash(470, SURFACE, 44, 1.5);
    this.sparkle(470, SURFACE - 120, sp.pattern === "glow" ? sp.fin : "#ffd23c", 26);
    this.say(`🐟 ${sp.name} — ${kg.toFixed(1)} kg!`, `+${pay} coins · combo x${this.combo.toFixed(1)} · caught ${this.caughtCount}`, 3);
    this.checkQuests();
    if (sp.boss) this.finish(true, "You landed the Emberfin Monarch — the cove bows to you!");
    else if (this.earned >= WIN_COINS) this.finish(true, `${this.earned} coins in the ledger — a legendary day!`);
  }

  finish(won, reason) {
    this.won = won;
    this.winReason = reason;
    this.mode = "end";
    this.shopOpen = false;
  }

  // ---- per-frame update -----------------------------------------------------
  update(dt) {
    this.t += dt;
    for (const p of this.particles) {
      p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
    for (const r of this.ripples) { r.age += dt; r.r += 46 * dt; }
    this.ripples = this.ripples.filter((r) => r.age < 1.1);
    for (const f of this.ambientFish) {
      f.x += f.dir * f.speed * dt;
      f.y += Math.sin(this.t * 1.4 + f.phase) * 9 * dt;
      f.phase += dt * 7;
      if (f.x < 420 && f.dir < 0) f.dir = 1;
      if (f.x > W - 30 && f.dir > 0) f.dir = -1;
    }
    if (this.mode === "title" || this.mode === "end") return;

    this.timeLeft -= dt;
    if (this.phase !== this.lastPhase) {
      this.lastPhase = this.phase;
      this.weather = Math.floor(this.rng() * 3);
      const names = ["Dawn breaks over Glasswater", "Noon glare — panfish rise", "Dusk — bass and pike hunt", "Lantern Night — glow fish wake"];
      this.say(names[this.phase], "New hour, new fish. Match bait and spot!", 2.8);
    }
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      if (this.mode !== "caught") this.finish(this.earned >= WIN_COINS, "");
      return;
    }

    if (this.mode === "charging") {
      this.charge += this.chargeDir * dt * 0.85;
      if (this.charge >= 1) { this.charge = 1; this.chargeDir = -1; }
      if (this.charge <= 0) { this.charge = 0; this.chargeDir = 1; }
    } else if (this.mode === "casting" && this.bobber) {
      this.bobber.fly += dt * 1.5;
      const f = Math.min(1, this.bobber.fly);
      this.bobber.x = 560 + (this.bobber.tx - 560) * f;
      this.bobber.y = 300 + (SURFACE - 300) * f - Math.sin(f * Math.PI) * 150;
      if (f >= 1) this.landBobber();
    } else if (this.mode === "waiting" && this.hooked) {
      const h = this.hooked;
      const tx = this.bobber.x + Math.sin(this.t * 0.9) * 46;
      const ty = SURFACE + 44 + this.spot.depth * 120;
      h.x += (tx - h.x) * Math.min(1, dt * 0.55);
      h.y += (ty - h.y) * Math.min(1, dt * 0.55);
      h.dir = tx >= h.x ? 1 : -1;
      h.phase += dt * 8;
      this.bobber.y = SURFACE + 2 + Math.sin(this.t * 2.6) * 2.4;
      if (this.biteStage === "none") {
        this.waitTimer -= dt;
        if (this.waitTimer <= 0) {
          if (this.nibblesLeft > 0) {
            this.biteStage = "nibble";
            this.biteTimer = 0.55;
            this.nibblesLeft--;
            this.audio.nibble();
            this.ripples.push({ x: this.bobber.x, y: SURFACE + 4, r: 5, age: 0 });
          } else {
            this.biteStage = "bite";
            this.biteTimer = 0.85 + this.upgrades.lure * 0.08;
            this.audio.biteAlarm();
            this.splash(this.bobber.x, SURFACE, 18, 1);
          }
        }
      } else if (this.biteStage === "nibble") {
        this.bobber.y += 7;
        this.biteTimer -= dt;
        if (this.biteTimer <= 0) {
          this.biteStage = "none";
          this.waitTimer = 0.7 + this.rng() * 1.1;
        }
      } else if (this.biteStage === "bite") {
        this.bobber.y = SURFACE + 16;
        this.biteTimer -= dt;
        if (this.biteTimer <= 0) {
          this.say("It stole the bait!", "Strike the instant you see !", 2.2);
          this.breakCombo();
          this.toIdle();
        }
      }
    } else if (this.mode === "fight" && this.fightSpecies) {
      this.updateFight(dt);
    } else if (this.mode === "caught") {
      this.caughtTimer -= dt;
      if (this.caughtFish) this.caughtFish.t += dt;
      if (this.caughtTimer <= 0 && this.mode === "caught") this.toIdle();
    }
  }

  updateFight(dt) {
    const sp = this.fightSpecies;
    this.runTimer -= dt;
    if (this.runTimer <= 0) {
      this.runTimer = 1.1 + this.rng() * 1.6;
      this.fishDir = this.rng() < 0.55 ? -this.fishDir : this.fishDir;
      this.running = this.rng() < 0.62;
      if (this.running) this.splash(this.fightFishX(), SURFACE, 12, 0.9);
    }
    const steerHelp = this.steer === this.fishDir ? 0.22 : this.steer === -this.fishDir ? -0.16 : 0;
    if (this.reeling) {
      this.tension += dt * (0.24 + sp.fight * 0.22 - this.upgrades.rod * 0.04 - steerHelp);
      if (Math.random() < dt * 14) this.audio.reelClick();
    } else {
      this.tension -= dt * 0.5;
    }
    if (this.running) {
      this.tension += dt * sp.fight * 0.24;
      this.fishDist = Math.min(1, this.fishDist + dt * 0.07 * sp.fight);
    }
    this.tension = Math.max(0, Math.min(1.12, this.tension));
    const inGreen = this.tension > 0.28 && this.tension < 0.84;
    if (this.reeling && inGreen) {
      this.fishDist -= dt * (0.25 + this.upgrades.reel * 0.05) * (1.3 - sp.fight * 0.42);
      this.fishStamina = Math.max(0, this.fishStamina - dt * 0.2);
    }
    if (this.tension < 0.09) {
      this.slackTimer += dt;
      if (this.slackTimer > 1.6) {
        this.say("Slack line — it slipped the hook!", "Keep tension in the green", 2.4);
        this.breakCombo();
        this.toIdle();
        return;
      }
    } else this.slackTimer = 0;
    if (this.tension >= 1) {
      this.audio.lineSnap();
      this.say("💥 Line snapped!", `${sp.name} was too strong — ease off on runs`, 2.6);
      this.breakCombo();
      this.toIdle();
      return;
    }
    if (this.hooked) {
      this.hooked.x = this.fightFishX();
      this.hooked.y = SURFACE + 40 + this.fishDist * 130 + Math.sin(this.t * 5) * 12;
      this.hooked.dir = this.fishDir;
      this.hooked.phase += dt * 13;
    }
    if (this.fishDist <= 0.04 || (this.fishStamina <= 0 && this.fishDist < 0.3)) this.landFish();
  }

  fightFishX() {
    return 500 + this.fishDist * 560 + this.fishDir * Math.sin(this.t * 1.7) * 40;
  }

  // Deterministic screenshot states (?shot=cover|fight|ledger|title).
  setupShot(name) {
    this.reset(777);
    this.banner = null;
    const seedLedger = [
      ["perch", 0.9, 16], ["trout", 1.8, 41], ["bass", 2.9, 63],
      ["koi", 3.4, 88], ["pike", 4.6, 118], ["eel", 3.8, 152],
    ];
    for (const [id, kg, coins] of seedLedger) {
      const sp = speciesById(id);
      this.ledger.push({ speciesId: id, name: sp.name, kg, coins });
      this.speciesLogged.add(id);
    }
    this.caughtCount = 7;
    this.coins = 286;
    this.earned = 478;
    this.bestKg = 4.6;
    this.combo = 2.1; this.bestCombo = 2.1; this.streak = 5;
    this.questDone = { variety: true, heavy: true, combo: true };
    if (name === "title") {
      this.mode = "title";
      this.timeLeft = DAY_SECONDS - 6;
      this.caughtCount = 0; this.ledger = []; this.speciesLogged = new Set();
      this.coins = 40; this.earned = 0; this.combo = 1; this.streak = 0;
      this.questDone = {}; this.bestKg = 0;
    } else if (name === "ledger") {
      this.mode = "idle";
      this.shopOpen = true;
      this.timeLeft = DAY_SECONDS * 0.13;
      this.weather = 0;
      this.baitIndex = 2; this.spotIndex = 2;
      this.upgrades = { rod: 2, reel: 1, lure: 2, lantern: 1 };
      this.banner = null;
    } else if (name === "fight") {
      this.mode = "fight";
      this.timeLeft = DAY_SECONDS * 0.36;
      this.weather = 2;
      this.baitIndex = 2; this.spotIndex = 2;
      const sp = speciesById("pike");
      this.fightSpecies = sp;
      this.fightKg = 5.2;
      this.tension = 0.71;
      this.fishDist = 0.52;
      this.fishStamina = 0.46;
      this.fishDir = 1;
      this.reeling = true;
      this.bobber = { x: 806, y: SURFACE + 8, tx: 806, ty: SURFACE, fly: 1 };
      this.hooked = { sp, x: 806, y: SURFACE + 96, dir: 1, phase: 2 };
      this.splash(806, SURFACE, 30, 1.2);
      this.banner = null;
    } else { // cover: golden-hour leap, big fish on the line
      this.mode = "caught";
      this.timeLeft = DAY_SECONDS * 0.34;
      this.weather = 0;
      this.baitIndex = 3; this.spotIndex = 2;
      const sp = speciesById("sailfin");
      this.caughtFish = { sp, kg: 7.4, pay: 286, x: 620, y: SURFACE - 150, t: 0.55 };
      this.caughtTimer = 99;
      this.bobber = { x: 712, y: SURFACE - 118, tx: 712, ty: SURFACE, fly: 1 };
      this.hooked = { sp, x: 652, y: SURFACE - 118, dir: 1, phase: 1.2 };
      this.splash(652, SURFACE, 46, 1.6);
      this.sparkle(652, SURFACE - 180, "#ffb84d", 30);
      this.say("🐟 Sailfin Royal — 7.4 kg!", "+286 coins · combo x2.1 · caught 8 · quest +90", 99);
      this.caughtCount = 8;
    }
    this.t = 12.4;
    if (this.banner) this.banner.until = 99;
    // settle particles a touch so splashes read in a still frame
    for (const p of this.particles) { p.age = 0.18; p.x += p.vx * 0.18; p.y += p.vy * 0.18; }
  }
}
