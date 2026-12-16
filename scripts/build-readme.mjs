// Builds the static SVG files used by README.md.
//
//   npm install
//   npm run readme
//
// Everything is a single still frame (no CSS keyframes, no fade frames), so
// the profile stays small and scrolls smoothly. Re-run after changing colours
// or copy. The ascii.rest version is pinned and the output is committed, so
// GitHub needs no build step to show it.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { bannerSvg, svg } from "ascii.rest/svg";
import { freeze } from "ascii.rest/kit";
import * as java from "ascii.rest/pieces/java";
import * as python from "ascii.rest/pieces/python";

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

// Header: block letters, double shadow, blue fade. effect "still" keeps it to
// one frame instead of a multi-frame glint loop.
const banner = {
    font: "block",
    shadow: "double",
    color: blue,
    shadowColor: shadow,
    effect: "still",
    label: "JM01",
    scale: 8,
};

// Language logos: frozen on their first frame so they are plain still SVGs, and
// recoloured in the same blues as the banner so both themes stay readable.
const logo = { scale: 5 };

const tint = (piece, palette) => ({ ...piece, meta: { ...piece.meta, palette } });

const pythonPalette = [
    // light page: body, accent snake, shadow, then glint and soft passes
    "#1e40af", "#2563eb", "#1e3a8a",
    "#1d4ed8", "#3b82f6", "#1e40af",
    "#2563eb", "#60a5fa", "#2563eb",
    // dark page
    "#60a5fa", "#dbeafe", "#3b82f6",
    "#7db7ff", "#eff6ff", "#60a5fa",
    "#93c5fd", "#f8fbff", "#7db7ff",
];
const javaPalette = [
    // light page: steam, cup, then glint and soft passes
    "#2563eb", "#1e40af",
    "#1d4ed8", "#1e3a8a",
    "#3b82f6", "#2563eb",
    // dark page
    "#e0f2fe", "#60a5fa",
    "#eff6ff", "#7db7ff",
    "#f8fbff", "#93c5fd",
];

const pythonPiece = tint(freeze(python, 0), pythonPalette);
const javaPiece = tint(freeze(java, 0), javaPalette);

const outputs = {
    "banner.svg": bannerSvg("JM01", { ...banner, dark: false }),
    "banner.dark.svg": bannerSvg("JM01", { ...banner, dark: true }),
    "python.svg": svg(pythonPiece, { ...logo, dark: false, label: "Python, in ascii" }),
    "python.dark.svg": svg(pythonPiece, { ...logo, dark: true, label: "Python, in ascii" }),
    "java.svg": svg(javaPiece, { ...logo, dark: false, label: "Java, in ascii" }),
    "java.dark.svg": svg(javaPiece, { ...logo, dark: true, label: "Java, in ascii" }),
};

for (const [name, contents] of Object.entries(outputs)) {
    const file = join(outDir, name);
    writeFileSync(file, contents);
    const viewBox = contents.match(/viewBox="([^"]+)"/)?.[1] ?? "?";
    const animated = /@keyframes|animation/.test(contents);
    console.log(
        `${relative(root, file).padEnd(34)} ` +
            `viewBox ${viewBox.padEnd(18)} ${(contents.length / 1024).toFixed(1)} KB ` +
            `${animated ? "ANIMATED" : "still"}`
    );
}
