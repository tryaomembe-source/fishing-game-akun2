// main.ts — hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ to /output (MAKEFUN_OUTPUT_DIR outside the
// grader) and writes dossier.json exactly as buildDossier builds it, so the
// sealed gate's dossier_matches check compares byte for byte.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const gameDir = join(root, "game");
const screenshotsDir = join(root, "screenshots");

mkdirSync(outputDir, { recursive: true });
cpSync(gameDir, join(outputDir, "game"), { recursive: true });
cpSync(screenshotsDir, join(outputDir, "screenshots"), { recursive: true });

// Dossier text is capped at 163,840 UTF-8 bytes (160 KiB) per the rules.
const dossier = buildDossier(root, { text_max_bytes: 163840 });
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log("Glasswater Ledger handed in: game/, screenshots/, dossier.json ->", outputDir);
