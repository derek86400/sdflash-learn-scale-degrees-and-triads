import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ANDROID_RES = join(ROOT, "android/app/src/main/res");
const BACKGROUND = "#09090b";

const MARK = readFileSync(join(ROOT, "assets/logo.svg"), "utf8")
  .replace(/<\?xml[^>]*>/, "")
  .replace(/<svg[^>]*>/, "")
  .replace(/<\/svg>/, "")
  .trim();

const SPLASH_SIZES = {
  "drawable/splash.png": [480, 480],
  "drawable-port-mdpi/splash.png": [320, 480],
  "drawable-port-hdpi/splash.png": [480, 800],
  "drawable-port-xhdpi/splash.png": [720, 1280],
  "drawable-port-xxhdpi/splash.png": [960, 1600],
  "drawable-port-xxxhdpi/splash.png": [1280, 1920],
  "drawable-land-mdpi/splash.png": [480, 320],
  "drawable-land-hdpi/splash.png": [800, 480],
  "drawable-land-xhdpi/splash.png": [1280, 720],
  "drawable-land-xxhdpi/splash.png": [1600, 960],
  "drawable-land-xxxhdpi/splash.png": [1920, 1280],
};

const LAUNCHER_SIZES = {
  "mipmap-mdpi": 48,
  "mipmap-hdpi": 72,
  "mipmap-xhdpi": 96,
  "mipmap-xxhdpi": 144,
  "mipmap-xxxhdpi": 192,
};

const FOREGROUND_SIZES = {
  "mipmap-mdpi": 108,
  "mipmap-hdpi": 162,
  "mipmap-xhdpi": 216,
  "mipmap-xxhdpi": 324,
  "mipmap-xxxhdpi": 432,
};

function renderSvg(svg) {
  return new Resvg(svg, {
    fitTo: { mode: "original" },
    font: { loadSystemFonts: false },
  })
    .render()
    .asPng();
}

function writePng(relPath, png) {
  const out = join(ANDROID_RES, relPath);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, png);
}

function markGroup(x, y, size) {
  const scale = size / 64;
  return `<g transform="translate(${x} ${y}) scale(${scale})">${MARK}</g>`;
}

function iconSvg(size, { background = BACKGROUND, logoRatio = 0.62 } = {}) {
  const logo = size * logoRatio;
  const origin = (size - logo) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" fill="${background}"/>
    ${markGroup(origin, origin, logo)}
  </svg>`;
}

function foregroundSvg(size) {
  const logo = size * 0.56;
  const origin = (size - logo) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    ${markGroup(origin, origin, logo)}
  </svg>`;
}

function splashSvg(width, height) {
  const logo = Math.min(width, height) * 0.42;
  const x = (width - logo) / 2;
  const y = (height - logo) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect width="${width}" height="${height}" fill="${BACKGROUND}"/>
    ${markGroup(x, y, logo)}
  </svg>`;
}

for (const [relPath, [width, height]] of Object.entries(SPLASH_SIZES)) {
  writePng(relPath, renderSvg(splashSvg(width, height)));
}

for (const [folder, size] of Object.entries(LAUNCHER_SIZES)) {
  const png = renderSvg(iconSvg(size));
  writePng(`${folder}/ic_launcher.png`, png);
  writePng(`${folder}/ic_launcher_round.png`, png);
}

for (const [folder, size] of Object.entries(FOREGROUND_SIZES)) {
  writePng(`${folder}/ic_launcher_foreground.png`, renderSvg(foregroundSvg(size)));
}

const sourceIcon = renderSvg(iconSvg(1024, { logoRatio: 0.64 }));
writeFileSync(join(ROOT, "assets/icon.png"), sourceIcon);
writeFileSync(join(ROOT, "assets/splash.png"), renderSvg(splashSvg(2732, 2732)));

console.log("Generated flashlight launcher icons and splash screens.");
