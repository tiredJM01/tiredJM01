// Builds the static SVG files used by README.md.
//
//   npm install
//   npm run readme
//
// Everything is a single still frame (no CSS keyframes, no fade frames), so
// the profile stays small and scrolls smoothly. Re-run after changing colours
// or copy. The ascii.rest version is pinned and the output is committed, so
// GitHub needs no build step to show it.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { bannerSvg, svg } from "ascii.rest/svg";
import { freeze, fromSvg, snapshot } from "ascii.rest/kit";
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

// Link buttons: Phosphor icons (scripts/phosphor, MIT) turned into 10x5 ASCII
// with ascii.rest's fromSvg(), then set beside the label inside a rounded
// rectangle. Still SVGs, one light and one dark version each.
const MONO = `ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace`;

const buttonThemes = {
    light: { bg: "#f2f6ff", border: "#b9cdf2", icon: "#2563eb", label: "#1e3a8a", arrow: "#5b7bb5" },
    dark: { bg: "#0e1729", border: "#2e4573", icon: "#7db7ff", label: "#eef3ff", arrow: "#8fa6cf" },
};

const escapeXml = (text) =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function asciiIcon(markup, name) {
    const piece = fromSvg(markup, {
        style: "logo",
        cols: 10,
        rows: 5,
        margin: 0,
        color: false,
        name,
    });
    return snapshot(piece, 0, { mono: true, paper: true })
        .text.split("\n")
        .map((row) => row.padEnd(piece.meta.cols, " "));
}

function buttonSvg(label, rows, themeName) {
    const c = buttonThemes[themeName];
    const width = 194;
    const height = 60;
    const iconX = 12;
    const iconW = rows[0].length * 5;
    const iconText = rows
        .map(
            (row, i) =>
                `<text x="${iconX}" y="${12 + i * 10}" textLength="${iconW}" lengthAdjust="spacing">${escapeXml(row)}</text>`
        )
        .join("");
    const labelX = iconX + iconW + 10;
    const arrowX = width - 26;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(label)}">
  <title>${escapeXml(label)}</title>
  <rect x="0.75" y="0.75" width="${width - 1.5}" height="${height - 1.5}" rx="13" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5"/>
  <g fill="${c.icon}" font-family='${MONO}' font-size="8" font-weight="600" xml:space="preserve">${iconText}</g>
  <text x="${labelX}" y="36" fill="${c.label}" font-family='${MONO}' font-size="16.5" font-weight="700" letter-spacing="0.2">${escapeXml(label)}</text>
  <path d="M${arrowX} 30h11m-4.5-4.5 4.5 4.5-4.5 4.5" fill="none" stroke="${c.arrow}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
}

const outputs = {
    "banner.svg": bannerSvg("JM01", { ...banner, dark: false }),
    "banner.dark.svg": bannerSvg("JM01", { ...banner, dark: true }),
    "python.svg": svg(pythonPiece, { ...logo, dark: false, label: "Python, in ascii" }),
    "python.dark.svg": svg(pythonPiece, { ...logo, dark: true, label: "Python, in ascii" }),
    "java.svg": svg(javaPiece, { ...logo, dark: false, label: "Java, in ascii" }),
    "java.dark.svg": svg(javaPiece, { ...logo, dark: true, label: "Java, in ascii" }),
};

const phosphorDir = join(root, "scripts", "phosphor");
for (const [file, label, icon] of [
    ["portfolio", "portfolio", "globe.svg"],
    ["discord", "discord", "discord-logo.svg"],
    ["youtube", "youtube", "youtube-logo.svg"],
]) {
    const rows = asciiIcon(readFileSync(join(phosphorDir, icon), "utf8"), label);
    outputs[`${file}.svg`] = buttonSvg(label, rows, "light");
    outputs[`${file}.dark.svg`] = buttonSvg(label, rows, "dark");
}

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
