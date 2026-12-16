// Builds the animated SVGs used by README.md.
//
//   npm install
//   npm run readme
//
// Writes light/dark pairs into assets/readme/. Re-run after changing colours,
// fonts or copy. The ascii.rest package pins the exact version and the
// generated files are committed, so GitHub needs no build step to show them.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { bannerSvg, svg } from "ascii.rest/svg";
import { cat } from "ascii.rest/pieces";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "assets", "readme");
mkdirSync(outDir, { recursive: true });

const blue = {
    light: ["#1d4ed8", "#4f8cff"],
    dark: ["#4f8cff", "#a5d8ff"],
};
const shadow = {
    light: "#c3d4f4",
    dark: "#2c3f68",
};

// Hero banner: big block letters, double shadow, a glint, and a typed tagline.
const banner = {
    font: "block",
    shadow: "double",
    color: blue,
    shadowColor: shadow,
    effect: "glint",
    tagline: "python · java · autohotkey",
    taglineColor: { light: "#475569", dark: "#8fa6cf" },
    label: "JM01 — python, java, autohotkey",
    scale: 8,
};

// Sleepy cat cameo, a callback to the old "meow" banner.
const catOptions = { scale: 4, seconds: 4, label: "A cat curled up asleep, in ascii" };

// Small banner standing in for AutoHotkey, which has no logo piece.
const ahk = {
    font: "bold",
    pixel: 1,
    gap: 1,
    shadow: "single",
    color: blue,
    shadowColor: shadow,
    effect: "glint",
    label: "AutoHotkey",
    scale: 4,
};

const outputs = {
    "banner.svg": bannerSvg("JM01", { ...banner, dark: false }),
    "banner.dark.svg": bannerSvg("JM01", { ...banner, dark: true }),
    "cat.svg": svg(cat, { ...catOptions, dark: false, ink: "#3b4a66" }),
    "cat.dark.svg": svg(cat, { ...catOptions, dark: true, ink: "#b9c8e6" }),
    "ahk.svg": bannerSvg("ahk", { ...ahk, dark: false }),
    "ahk.dark.svg": bannerSvg("ahk", { ...ahk, dark: true }),
};

for (const [name, contents] of Object.entries(outputs)) {
    const file = join(outDir, name);
    writeFileSync(file, contents);
    const viewBox = contents.match(/viewBox="([^"]+)"/)?.[1] ?? "?";
    const width = contents.match(/<svg[^>]*\swidth="([^"]+)"/)?.[1] ?? "?";
    const height = contents.match(/<svg[^>]*\sheight="([^"]+)"/)?.[1] ?? "?";
    console.log(
        `${relative(root, file).padEnd(34)} ${`${width}×${height}`.padEnd(10)} ` +
            `viewBox ${viewBox.padEnd(18)} ${(contents.length / 1024).toFixed(1)} KB`
    );
}
