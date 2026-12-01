import { writeFileSync } from "node:fs";

/* ============ shared: printed sheet + pen ============ */

const PAPER = "#fbfaf5";
const PRINT = "#2f2f2b";
const PRINT2 = "#6a6a63";
const RULE = "#b9b8ae";
const RED = "#c0382a";
const BLUE = "#2b4a8f";
const PENCIL = "#6f6f68";

const MONO = `Menlo, 'SF Mono', 'Courier New', monospace`;
const HAND = `'Bradley Hand', 'Noteworthy', 'Marker Felt', sans-serif`;
const HAND2 = `'Noteworthy', 'Bradley Hand', sans-serif`;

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

function pl(x1, y1, x2, y2, w = 1, c = PRINT) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="square"/>`;
}

function pbox(x, y, w, h, dash = "") {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${PRINT}" stroke-width="1.3"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
}

function p(x, y, s, o = {}) {
  const { size = 16, fill = PRINT, weight = 400, anchor = "start", ls = 0, font = MONO } = o;
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${ls}">${esc(s)}</text>`;
}

function h(x, y, s, o = {}) {
  const { size = 20, fill = BLUE, anchor = "start", rotate = 0, font = HAND2, weight = 400 } = o;
  const tr = rotate ? ` transform="rotate(${rotate} ${x} ${y})"` : "";
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${tr}>${esc(s)}</text>`;
}

function penLine(x1, y1, x2, y2, o = {}) {
  const { w = 2, color = BLUE, seed = 1, bow = 2, op = 1 } = o;
  const r = rng(seed * 6151 + 3);
  const j = () => (r() - 0.5) * bow * 2;
  return `<path d="M${x1} ${y1} Q${(x1 + x2) / 2 + j()} ${(y1 + y2) / 2 + j()} ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
}

function penArrow(x1, y1, x2, y2, o = {}) {
  const { w = 1.8, color = BLUE, seed = 2, bend = 12 } = o;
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

function defs() {
  return `<defs>
  <filter id="stampRough">
    <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="21" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6"/>
  </filter>
  <filter id="grain">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="5"/>
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer><feFuncA type="linear" slope="0.09"/></feComponentTransfer>
  </filter>
  <marker id="pt" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
    <path d="M0 0 L10 5 L0 10 z" fill="${PRINT}"/>
  </marker>
</defs>`;
}

function sheet(W, H, meta, body) {
  let s = `<rect width="${W}" height="${H}" fill="${PAPER}"/>`;
  s += p(80, 76, meta.left, { size: 13, ls: 4 });
  s += p(W - 80, 76, meta.right, { size: 13, ls: 2.6, anchor: "end" });
  s += pl(80, 92, W - 80, 92, 1.4);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
${defs()}
${s}
${body}
<rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.55" style="mix-blend-mode:multiply"/>
</svg>`;
}

/* ============ 1. roster ============ */

function fig1() {
  const W = 1240;
  const H = 1120;
  let s = "";

  s += p(80, 138, "THE TEAM", { size: 30, weight: 700, ls: 1 });
  s += p(80, 166, "16 agents · 12 run by default · 4 on request · one markdown file each", {
    size: 13,
    fill: PRINT2,
  });

  const defaultAgents = [
    ["PRODUCT MANAGER", "what and why, decided once"],
    ["SPEC WRITER", "requirements as cases"],
    ["ARCHITECT", "shape, boundaries, data"],
    ["DESIGNER", "interface, states, flow"],
    ["BACKEND", "services and data"],
    ["FRONTEND", "screens against mocks"],
    ["QA", "tests, then the gate"],
    ["DEVOPS", "infra and pipelines"],
    ["SECURITY", "threat model, then review"],
    ["CODE REVIEW", "fresh eyes on the diff"],
    ["COPYWRITER", "user-facing words"],
    ["SEO", "public routes, structured data"],
  ];
  const optIn = [
    ["GROWTH", "funnels, experiments"],
    ["DATA ANALYST", "metrics and queries"],
    ["PENTESTER", "attacks the build"],
    ["RELEASE MANAGER", "ships and tags"],
  ];

  function row(x, y, w, name, note, faded = false) {
    let out = p(x, y + 22, name, { size: 14, weight: 700, fill: faded ? PRINT2 : PRINT });
    out += p(x, y + 42, note, { size: 12, fill: PRINT2 });
    out += pl(x, y + 54, x + w, y + 54, 0.8, RULE);
    return out;
  }

  // 12 default in two columns of 6
  defaultAgents.forEach(([n, d], i) => {
    const col = i < 6 ? 0 : 1;
    const r = i % 6;
    const x = 80 + col * 540;
    s += row(x, 222 + r * 62, 500, n, d);
  });

  // divider + on request
  s += pl(80, 604, W - 80, 604, 1.4);
  s += p(80, 640, "ON REQUEST", { size: 13, ls: 3, fill: PRINT2 });
  optIn.forEach(([n, d], i) => {
    const col = i % 2;
    const r = Math.floor(i / 2);
    const x = 80 + col * 540;
    s += row(x, 656 + r * 62, 500, n, d);
  });

  // pen: bracket around the on-request block, note underneath
  s += penLine(66, 650, 66, 768, { w: 2, seed: 31, bow: 1.2, color: BLUE });
  s += penLine(66, 650, 76, 650, { w: 2, color: BLUE, seed: 32 });
  s += penLine(66, 768, 76, 768, { w: 2, color: BLUE, seed: 33 });
  s += h(58, 800, "these four run when I say so", { size: 21, fill: BLUE, rotate: -0.8 });
  s += penLine(58, 810, 380, 812, { w: 1.6, color: BLUE, seed: 34, bow: 1.4 });

  // pen: orchestrator note
  s += h(700, 140, "the one that runs this", { size: 20, fill: RED, rotate: -1 });
  s += h(700, 164, "isn't on the list — it delegates,", { size: 20, fill: RED, rotate: -1 });
  s += h(700, 188, "it doesn't do the work", { size: 20, fill: RED, rotate: -1 });
  s += penLine(986, 220, 1002, 208, { w: 2, color: RED, seed: 40 });
  s += penLine(1002, 208, 1018, 220, { w: 2, color: RED, seed: 41 });
  s += penLine(1002, 210, 1002, 236, { w: 1.6, color: RED, seed: 42 });

  // printed footer + pen
  s += pl(80, 860, W - 80, 860, 0.8, RULE);
  s += p(80, 884, "THE ROSTER CHANGES AFTER A RETROSPECTIVE, NOT IN THE MIDDLE OF A RUN", {
    size: 12,
    ls: 1.2,
    fill: PRINT2,
  });
  s += h(80, 916, "behind them: skills — a handful do most of the work", { size: 19, fill: PENCIL, rotate: -0.5 });
  s += pl(80, 940, W - 80, 940, 1.4);
  s += p(80, 968, "EACH ENTRY DECLARES WHAT IT NEEDS, WHAT IT PRODUCES, AND HOW IT HANDS OFF", {
    size: 12,
    ls: 1.6,
    fill: PRINT2,
  });
  s += p(80, 1064, "12 BY DEFAULT · 4 ON REQUEST · 1 HUMAN", { size: 12, ls: 2.4, fill: PRINT2 });
  s += p(W - 80, 1064, "SHEET 1 / 4", { size: 12, ls: 2.4, fill: PRINT2, anchor: "end" });

  s += h(150, 1000, "plain files, so the team outlives the tool", { size: 20, fill: BLUE, rotate: -0.7 });
  s += penLine(150, 1010, 520, 1012, { w: 1.6, color: BLUE, seed: 44, bow: 1.4 });

  return sheet(W, H, { left: "SOFTWARE FACTORY", right: "AGENT ROSTER · SHEET 1 OF 4" }, s);
}

/* ============ 2. the run (from v4) ============ */

function fig2() {
  const W = 1240;
  const H = 1320;
  let s = "";

  s += p(80, 138, "THE RUN", { size: 30, weight: 700, ls: 1 });
  s += p(80, 166, "printed 12 nov 2026 · rev 4 · one page, no annexes", { size: 13, fill: PRINT2 });

  s += p(80, 220, "01  PRODUCT REQUIREMENTS", { size: 13, ls: 2.4 });
  s += pbox(80, 236, 520, 78);
  s += p(104, 272, "PRD", { size: 22, weight: 700 });
  s += p(104, 296, "written once, agreed once", { size: 14, fill: PRINT2 });

  s += p(80, 366, "02  SPECIFICATION SET — PARALLEL", { size: 13, ls: 2.4 });
  const trio = [
    ["SPEC", "rules as cases"],
    ["ARCHITECTURE", "shape, data"],
    ["DESIGN", "screens, flow"],
  ];
  trio.forEach(([k, v], i) => {
    const x = 80 + i * 178;
    s += pbox(x, 382, 166, 70);
    s += p(x + 14, 412, k, { size: 15, weight: 700 });
    s += p(x + 14, 434, v, { size: 11, fill: PRINT2 });
  });
  s += h(80, 480, "3 in parallel — not one after another", { size: 19, fill: BLUE, rotate: -0.6 });
  s += penLine(80, 488, 470, 490, { w: 1.6, color: BLUE, seed: 31, bow: 1.4 });

  s += p(80, 528, "03  CONTRACT", { size: 13, ls: 2.4 });
  s += pbox(80, 544, 520, 84);
  s += pbox(86, 550, 508, 72);
  s += p(104, 580, "API CONTRACT", { size: 20, weight: 700, ls: 1 });
  s += p(104, 604, "published before build · a missing field blocks", { size: 12, fill: PRINT2 });
  s += `<rect x="500" y="562" width="84" height="24" fill="${PRINT}"/>`;
  s += p(510, 580, "PUBLISHED", { size: 11, fill: PAPER, ls: 1.4 });

  s += `<ellipse cx="470" cy="586" rx="130" ry="58" fill="none" stroke="${RED}" stroke-width="2.2" transform="rotate(-3 470 586)"/>`;
  s += penArrow(640, 554, 692, 508, { color: RED, seed: 45 });
  s += h(700, 492, "nobody may guess", { size: 20, fill: RED, rotate: -1.5 });
  s += h(700, 516, "past this page", { size: 20, fill: RED, rotate: -1.5 });

  s += p(80, 680, "04  BUILD", { size: 13, ls: 2.4 });
  s += pbox(80, 696, 520, 74);
  s += p(104, 728, "BUILD  ·  5 AGENTS", { size: 17, weight: 700 });
  s += p(104, 750, "backend · frontend · infra · threat · tests", { size: 12, fill: PRINT2 });

  s += p(80, 810, "05  INDEPENDENT GATES", { size: 13, ls: 2.4 });
  const gates = [
    ["01", "QA + DESIGN REVIEW", "at the same time · design only for UI changes", 226],
    ["02", "SECURITY", "", 126],
    ["03", "CODE REVIEW", "", 126],
  ];
  let gx = 80;
  gates.forEach(([n, g, sub, w], i) => {
    s += pbox(gx, 826, w, 62);
    s += p(gx + 10, 850, n, { size: 11, fill: PRINT2 });
    s += p(gx + 10, 874, g, { size: 12, weight: 700 });
    s += `<path d="M${gx + 16} ${902} l7 -6 l11 14" fill="none" stroke="${BLUE}" stroke-width="2" stroke-linecap="round"/>`;
    if (i < gates.length - 1) s += `<path d="M${gx + w + 2} 857 L${gx + w + 10} 857" stroke="${PRINT}" stroke-width="1.2" marker-end="url(#pt)"/>`;
    gx += w + 10;
  });
  s += h(96, 934, "same time · design review only for UI changes", { size: 17, fill: RED, rotate: -0.8 });

  s += p(80, 978, "06  RESULT", { size: 13, ls: 2.4 });
  s += pbox(80, 994, 250, 78);
  s += p(104, 1026, "VERIFIED", { size: 16, weight: 700 });
  s += p(104, 1050, "every gate passed", { size: 11, fill: PRINT2 });
  s += pbox(348, 994, 250, 78);
  s += p(372, 1026, "BLOCKERS", { size: 16, weight: 700 });
  s += p(372, 1050, "each one with an owner", { size: 11, fill: PRINT2 });

  s += p(80, 1118, "07  HUMAN", { size: 13, ls: 2.4 });
  s += `<rect x="80" y="1134" width="520" height="70" fill="none" stroke="${PRINT}" stroke-width="1.3" stroke-dasharray="7 5"/>`;
  s += p(104, 1166, "MERGE · DEPLOY · LIVE KEYS · REAL MONEY", { size: 13, weight: 700 });
  s += p(104, 1188, "a separate CI gate merges the small, clean ones", { size: 11, fill: PRINT2 });

  // notes column
  s += pl(660, 200, 660, 1200, 1, PRINT2);
  s += p(700, 226, "NOTES", { size: 13, ls: 3 });
  const notes = [
    ["1.", "One contract, published, before any builder starts."],
    ["2.", "QA and design review run together; security and code review follow."],
    ["3.", "A run ends as a verdict. Merging is a separate gate."],
  ];
  notes.forEach(([n, v], i) => {
    const y = 262 + i * 62;
    s += p(700, y, n, { size: 12, fill: PRINT2 });
    const words = v.split(" ");
    const lines = [];
    let row = "";
    words.forEach((wd) => {
      if ((row + " " + wd).trim().length > 34) {
        lines.push(row.trim());
        row = wd;
      } else row += " " + wd;
    });
    lines.push(row.trim());
    lines.forEach((l, k) => (s += p(724, y + k * 18, l, { size: 12, fill: PRINT2 })));
  });

  // repair loop: blocker back to the agent that caused it
  s += penLine(598, 1033, 632, 1033, { color: RED, w: 2, seed: 91 });
  s += penLine(632, 1033, 632, 742, { color: RED, w: 2, seed: 92, bow: 1.2 });
  s += penArrow(632, 742, 606, 742, { color: RED, w: 2, seed: 93, bend: 4 });
  s += h(700, 620, "a blocker goes to its", { size: 20, fill: RED, rotate: -1 });
  s += h(700, 644, "causal owner, dependent", { size: 20, fill: RED, rotate: -1 });
  s += h(700, 668, "work is invalidated, and", { size: 20, fill: RED, rotate: -1 });
  s += h(700, 692, "independent work continues.", { size: 20, fill: RED, rotate: -1 });

  s += h(700, 560, "the one rule I would keep", { size: 20, fill: BLUE, rotate: -1 });
  s += h(700, 584, "if I lost all the rest", { size: 20, fill: BLUE, rotate: -1 });
  s += penArrow(692, 570, 640, 580, { color: BLUE, seed: 77 });

  s += h(700, 740, "every pass costs money —", { size: 19, fill: PENCIL, rotate: -1 });
  s += h(700, 764, "which is why the loop is capped", { size: 19, fill: PENCIL, rotate: -1 });
  s += penArrow(700, 722, 646, 758, { color: PENCIL, seed: 78, w: 1.4 });

  s += `<g transform="rotate(-8 752 1012)" filter="url(#stampRough)" opacity="0.78">
  <rect x="672" y="986" width="160" height="52" fill="none" stroke="${RED}" stroke-width="3"/>
  <rect x="678" y="992" width="148" height="40" fill="none" stroke="${RED}" stroke-width="1"/>
  </g>`;
  s += p(752, 1023, "PASS", { size: 24, weight: 700, fill: RED, anchor: "middle", ls: 4 });

  s += h(700, 1086, "and then I read it anyway,", { size: 19, fill: RED, rotate: -1 });
  s += h(700, 1110, "because I don't trust printers", { size: 19, fill: RED, rotate: -1 });

  s += pl(80, 1240, W - 80, 1240, 1.4);
  s += p(80, 1268, "12 AGENTS · 4 GATES · 1 HUMAN", { size: 12, ls: 2.4, fill: PRINT2 });
  s += p(W - 80, 1268, "SHEET 2 / 4", { size: 12, ls: 2.4, fill: PRINT2, anchor: "end" });
  s += h(430, 1274, "and one tired person", { size: 19, fill: BLUE, rotate: -1 });

  return sheet(W, H, { left: "SOFTWARE FACTORY", right: "RUN PROTOCOL · SHEET 2 OF 4" }, s);
}

/* ============ 3. ladder ============ */

function fig3() {
  const W = 1240;
  const H = 1180;
  let s = "";

  s += p(80, 138, "THE LADDER", { size: 30, weight: 700, ls: 1 });
  s += p(80, 166, "agents map to tiers, not to model names · a model swap is one file", { size: 13, fill: PRINT2 });

  s += p(80, 226, "TIER", { size: 12, ls: 3, fill: PRINT2 });
  s += p(250, 226, "MODEL", { size: 12, ls: 3, fill: PRINT2 });
  s += p(560, 226, "IT DOES", { size: 12, ls: 3, fill: PRINT2 });
  s += pl(80, 238, 660, 238, 1.2);

  const rows = [
    ["03", "ADVISOR", "Claude Opus", ["contract, design consult,", "security review, code review"]],
    ["02", "LEAD", "Claude Sonnet", ["planning, product, architecture,", "design, the QA gate"]],
    ["01", "WORKER", "DeepSeek V4.1 Flash", ["implementation, tests,", "refactors, search"]],
  ];

  rows.forEach(([n, name, model, does], i) => {
    const y = 260 + i * 150;
    s += p(80, y + 34, n, { size: 22, weight: 700, fill: PRINT2 });
    s += p(80, y + 60, name, { size: 14, weight: 700 });
    s += p(250, y + 34, model, { size: 15, weight: 700 });
    does.forEach((d, k) => (s += p(560, y + 30 + k * 20, d, { size: 12, fill: PRINT2 })));
    s += pl(80, y + 130, 660, y + 130, 0.8, RULE);
  });

  s += p(80, 786, "ESCALATION: WORKER → ONE REWRITE → LEAD → ADVISOR", { size: 12, ls: 1.6, fill: PRINT2 });
  s += p(80, 808, "A TASK TYPE GOES BACK TO THE LEAD IF ITS REWRITE RATE PASSES 1 IN 7", {
    size: 12,
    ls: 1.2,
    fill: PRINT2,
  });
  s += pl(80, 838, W - 80, 838, 1, RULE);

  // pen: climbing arrow in the right margin
  s += penArrow(1006, 700, 1006, 268, { color: RED, seed: 60, w: 2.2, bend: 14 });
  [325, 475, 625].forEach((y, i) => {
    s += penLine(1008, y, 1044, y, { w: 1.6, color: RED, seed: 64 + i, bow: 1 });
  });
  s += h(1082, 660, "only with evidence", { size: 21, fill: RED, rotate: -90 });

  // pen block under the table
  s += h(80, 868, "a step up costs real money —", { size: 21, fill: BLUE, rotate: -0.6 });
  s += h(80, 894, "so it has to be earned", { size: 21, fill: BLUE, rotate: -0.6 });
  s += penLine(80, 904, 470, 906, { w: 1.8, color: BLUE, seed: 63, bow: 1.6 });

  s += h(80, 946, "the cheap tier caught the tier", { size: 20, fill: PENCIL, rotate: -0.8 });
  s += h(80, 972, "above it, once: a brief that", { size: 20, fill: PENCIL, rotate: -0.8 });
  s += h(80, 998, "contradicted the contract. it stopped.", { size: 20, fill: PENCIL, rotate: -0.8 });

  s += h(620, 868, "a different model on the", { size: 21, fill: RED, rotate: -0.8 });
  s += h(620, 894, "check is worth more than", { size: 21, fill: RED, rotate: -0.8 });
  s += h(620, 920, "one model doing both.", { size: 21, fill: RED, rotate: -0.8 });

  s += pl(80, 1040, W - 80, 1040, 1.4);
  s += p(80, 1068, "BENCHMARK BEFORE IMPLEMENTATION: 5 OF 5 · 8 NOV 2026 · FIVE SMALL TASKS", {
    size: 12,
    ls: 1.2,
    fill: PRINT2,
  });
  s += p(80, 1140, "ONE FILE PER AGENT · ONE MODEL PER TIER · SWARM IS READ-ONLY, NOT SHOWN", { size: 11, ls: 2, fill: PRINT2 });
  s += p(W - 80, 1140, "SHEET 3 / 4", { size: 12, ls: 2.4, fill: PRINT2, anchor: "end" });

  return sheet(W, H, { left: "SOFTWARE FACTORY", right: "MODEL POLICY · SHEET 3 OF 4" }, s);
}

/* ============ 4. failures ============ */

function fig4() {
  const W = 1240;
  const H = 1180;
  let s = "";

  s += p(80, 138, "WHAT CHANGED", { size: 30, weight: 700, ls: 1 });
  s += p(80, 166, "every rule below started as an incident · the last column is what now runs", {
    size: 13,
    fill: PRINT2,
  });

  s += p(80, 226, "DATE", { size: 12, ls: 3, fill: PRINT2 });
  s += p(200, 226, "INCIDENT", { size: 12, ls: 3, fill: PRINT2 });
  s += p(560, 226, "RULE — ADDED BY HAND", { size: 12, ls: 3, fill: PRINT2 });
  s += p(860, 226, "NOW SOMETHING RUNS", { size: 12, ls: 3, fill: PRINT2 });
  s += pl(80, 238, W - 80, 238, 1.2);

  const rows = [
    [
      "18 OCT",
      ["A QA agent stalled a minute", "into an overnight run.", "Eight hours produced nothing."],
      ["check in every", "30 minutes"],
      ["a scheduled post,", "every 30 minutes"],
    ],
    [
      "09 NOV",
      ["A model was picked from habit,", "though the policy named", "another one."],
      ["check the policy", "before the model"],
      ["which-model, then", "a hook that blocks", "the wrong tier"],
    ],
    [
      "10 NOV",
      ["High-effort reviews burned", "666k thinking tokens in a day,", "against 6k the day before."],
      ["medium effort unless", "a reason is written down"],
      ["a test that fails if", "the cost rule is", "removed"],
    ],
  ];

  rows.forEach(([date, inc, rule, code], i) => {
    const y = 260 + i * 210;
    s += p(80, y + 26, date, { size: 13, weight: 700, fill: PRINT2 });
    inc.forEach((l, k) => (s += p(200, y + 22 + k * 20, l, { size: 13 })));
    rule.forEach((l, k) => (s += h(566, y + 30 + k * 26, l, { size: 20, fill: BLUE, rotate: -0.6 })));
    code.forEach((l, k) => (s += p(866, y + 22 + k * 18, l, { size: 12, fill: PRINT2 })));
    s += pl(80, y + 150, W - 80, y + 150, 0.8, RULE);
  });

  // ruled guide lines upright in the hand-written column
  rows.forEach((_, i) => {
    const y = 260 + i * 210;
    s += pl(548, y - 4, 548, y + 120, 1, "#d8d7cd");
    s += pl(850, y - 4, 850, y + 120, 1, "#d8d7cd");
  });

  // pen marks on the incidents
  s += penLine(200, 356, 372, 358, { color: RED, w: 2, seed: 80, bow: 1.4 });
  s += penLine(200, 566, 452, 568, { color: RED, w: 2, seed: 81, bow: 1.4 });
  s += penLine(200, 776, 430, 778, { color: RED, w: 2, seed: 82, bow: 1.4 });
  s += h(205, 380, "eight hours, gone", { size: 20, fill: RED, rotate: -1 });
  s += h(205, 590, "habit is not a policy", { size: 20, fill: RED, rotate: -1 });
  s += h(205, 800, "a whole day of that", { size: 20, fill: RED, rotate: -1 });

  // closing lines
  s += pl(80, 940, W - 80, 940, 1.4);
  s += p(80, 982, "A RULE IN A DOCUMENT WAS NOT ENOUGH.", { size: 19, weight: 700, ls: 1.2 });
  s += h(560, 984, "so it became a check", { size: 22, fill: BLUE, rotate: -0.8 });
  s += penLine(560, 994, 800, 996, { color: BLUE, w: 1.8, seed: 88, bow: 1.6 });

  s += p(80, 1040, "THE CONTROLLER RECORDS WHAT AGENTS REPORT — IT CANNOT PROVE A TEST RAN", {
    size: 12,
    ls: 1.2,
    fill: PRINT2,
  });
  s += p(80, 1126, "THREE FAILURES · THREE RULES · THREE THINGS THAT DO NOT FORGET", { size: 12, ls: 2.4, fill: PRINT2 });
  s += p(W - 80, 1126, "SHEET 4 / 4", { size: 12, ls: 2.4, fill: PRINT2, anchor: "end" });

  return sheet(W, H, { left: "SOFTWARE FACTORY", right: "CHANGELOG · SHEET 4 OF 4" }, s);
}

const out = {
  "fig-1-team.svg": fig1(),
  "fig-2-pipeline.svg": fig2(),
  "fig-3-ladder.svg": fig3(),
  "fig-4-failures.svg": fig4(),
};
for (const [n, c] of Object.entries(out)) {
  writeFileSync(new URL(n, import.meta.url), c);
  console.log("wrote", n);
}
