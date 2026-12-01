// Cover sheet for the article: 1240x520 (2.38:1), the shape dev.to and Medium crop to.
// Same paper, mono type and pen layer as the four figures.
//
//   node build-cover.mjs        -> cover.svg
//   render at 2x with headless Chrome -> cover.png
import { writeFileSync } from "node:fs";

const PAPER = "#fbfaf5";
const PRINT = "#2f2f2b";
const PRINT2 = "#6a6a63";
const RED = "#c0382a";
const BLUE = "#2b4a8f";

const MONO = `Menlo, 'SF Mono', 'Courier New', monospace`;
const HAND2 = `'Noteworthy', 'Bradley Hand', sans-serif`;

const W = 1240;
const H = 520;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pl = (x1, y1, x2, y2, w = 1, c = PRINT) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="square"/>`;

function p(x, y, s, o = {}) {
  const { size = 16, fill = PRINT, weight = 400, anchor = "start", ls = 0 } = o;
  return `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${ls}">${esc(s)}</text>`;
}

function h(x, y, s, o = {}) {
  const { size = 22, fill = BLUE, rotate = 0 } = o;
  const tr = rotate ? ` transform="rotate(${rotate} ${x} ${y})"` : "";
  return `<text x="${x}" y="${y}" font-family="${HAND2}" font-size="${size}" font-weight="400" fill="${fill}" text-anchor="start"${tr}>${esc(s)}</text>`;
}

function penLine(x1, y1, x2, y2, o = {}) {
  const { w = 2, color = BLUE, seed = 1, bow = 2 } = o;
  const r = rng(seed * 6151 + 3);
  const j = () => (r() - 0.5) * bow * 2;
  return `<path d="M${x1} ${y1} Q${(x1 + x2) / 2 + j()} ${(y1 + y2) / 2 + j()} ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
}

function penArrow(x1, y1, x2, y2, o = {}) {
  const { w = 1.8, color = RED, seed = 2, bend = 12 } = o;
  const r = rng(seed * 977 + 5);
  const cx = (x1 + x2) / 2 + (r() - 0.5) * bend;
  const cy = (y1 + y2) / 2 + (r() - 0.5) * bend;
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const s = 9;
  return (
    `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M${x2 + Math.cos(ang + 0.45) * s} ${y2 + Math.sin(ang + 0.45) * s} L${x2} ${y2} L${x2 + Math.cos(ang - 0.45) * s} ${y2 + Math.sin(ang - 0.45) * s}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`
  );
}

const defs = `<defs>
  <filter id="grain">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="5"/>
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer><feFuncA type="linear" slope="0.09"/></feComponentTransfer>
  </filter>
</defs>`;

let s = "";

// header
s += p(80, 70, "SOFTWARE FACTORY", { size: 13, ls: 4 });
s += p(W - 80, 70, "COVER SHEET", { size: 13, ls: 2.6, anchor: "end" });
s += pl(80, 86, W - 80, 86, 1.4);

// title
s += p(80, 200, "A SOFTWARE FACTORY", { size: 54, weight: 700, ls: 1 });
s += p(80, 262, "THAT IMPROVES ITSELF", { size: 54, weight: 700, ls: 1 });

// standfirst
s += p(80, 292, "agents that write, review and repair the work —", { size: 14, fill: PRINT2 });
s += p(80, 314, "and the part that still needs a person", { size: 14, fill: PRINT2 });

// pen layer
s += h(836, 190, "the model is not", { size: 25, fill: RED, rotate: -2.5 });
s += h(836, 222, "the factory — and", { size: 25, fill: RED, rotate: -2.5 });
s += h(836, 254, "neither is the roster.", { size: 25, fill: RED, rotate: -2.5 });
s += h(792, 330, "the retro is the part that learns", { size: 20, fill: BLUE, rotate: -1.2 });
s += penLine(790, 340, 1156, 342, { color: BLUE, w: 1.8, seed: 33, bow: 1.6 });

// four sheets inside
for (let i = 0; i < 4; i++) {
  const x = 80 + i * 54;
  s += `<rect x="${x}" y="330" width="44" height="30" fill="none" stroke="${PRINT}" stroke-width="1"/>`;
  s += p(x + 22, 350, `${i + 1}`, { size: 11, fill: PRINT2, anchor: "middle" });
}
s += penLine(84, 368, 300, 370, { color: BLUE, w: 1.6, seed: 35, bow: 1.2 });
s += h(320, 362, "four sheets inside", { size: 20, fill: BLUE, rotate: -0.8 });

// footer
s += pl(80, 402, W - 80, 402, 1.2);
s += p(80, 442, "FOUR FIGURES · ONE RUN · ONE HUMAN", { size: 12, ls: 2.4, fill: PRINT2 });
s += p(W - 80, 442, "PRINTED SHEETS, MARKED UP BY HAND", { size: 12, ls: 2.2, anchor: "end", fill: PRINT2 });

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
${defs}
<rect width="${W}" height="${H}" fill="${PAPER}"/>
${s}
<rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.55" style="mix-blend-mode:multiply"/>
</svg>`;

writeFileSync(new URL("cover.svg", import.meta.url), svg);
console.log("wrote cover.svg");
