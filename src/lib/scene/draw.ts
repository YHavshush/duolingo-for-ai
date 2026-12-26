/**
 * The illustrations, as SVG strings. The colours are fixed: the drawing looks the
 * same in light and dark mode. Anything a learner typed goes through esc().
 * Classes and ids start with "scene-".
 */

import type { Taste } from "./read";

export type Mood = "yay" | "meh" | "idle" | "shock" | "sneeze" | "point";
export type Pose = "idle" | "think" | "carry" | "proud" | "oops" | "cheer";

export const esc = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Fonts go in a style attribute: presentation attributes do not resolve var(). */
const DISPLAY_FONT = 'style="font-family:var(--font-fredoka),sans-serif;font-weight:600"';
const BODY_FONT = 'style="font-family:var(--font-nunito),sans-serif;font-weight:800"';

/* ---------- people ---------- */

const SKIN = ["#f6c9a4", "#8d5a3b", "#e8b088", "#f9d9bf", "#b97a52"];
const HAIR = ["#3a2418", "#1d1a24", "#c9762b", "#e6c25a", "#6b3a22", "#8a8fa3"];
const SHIRT = ["#ff7a59", "#ffd23f", "#2bb58c", "#f25c8a", "#7a5cf0", "#1f9fd6"];

/** Where each colleague stands. */
export const TEAM: [number, number][] = [
  [210, 184],
  [290, 184],
  [170, 184],
  [330, 184],
  [250, 184],
  [370, 184],
  [190, 136],
  [270, 136],
  [230, 136],
  [310, 136],
  [350, 136],
  [150, 136],
];
export const SANNE = 0;
export const FATIMA = 1;
export const JOOST = 2;
export const MARK = 3;
export const PIETER = 5;

const MOUTH: Record<Mood, string> = {
  yay: '<path d="M-6 5h12c0 8-12 8-12 0Z" fill="#7a1f2b"/>',
  meh: '<path d="M-4 8q4-4 8 0" fill="none" stroke="#3a2418" stroke-width="2" stroke-linecap="round"/>',
  idle: '<path d="M-4 6q4 3 8 0" fill="none" stroke="#3a2418" stroke-width="2" stroke-linecap="round"/>',
  shock: '<ellipse cy="8" rx="3.500" ry="4.500" fill="#7a1f2b"/>',
  sneeze: '<ellipse cy="8" rx="5" ry="3.500" fill="#7a1f2b"/>',
  point: '<path d="M-4 7h8" stroke="#3a2418" stroke-width="2" stroke-linecap="round"/>',
};

function eyesFor(mood: Mood) {
  switch (mood) {
    case "yay":
      return '<path d="M-7-1q2.500-4 5 0M2-1q2.500-4 5 0" fill="none" stroke="#231815" stroke-width="2.200" stroke-linecap="round"/>';
    case "sneeze":
      return '<path d="M-7-3l4 3-4 2M7-3l-4 3 4 2" fill="none" stroke="#231815" stroke-width="2" stroke-linecap="round"/>';
    case "shock":
      return '<g fill="#fff"><circle cx="-5" r="4"/><circle cx="5" r="4"/></g><circle cx="-5" r="2" fill="#231815"/><circle cx="5" r="2" fill="#231815"/>';
    default:
      return '<circle cx="-5" r="2" fill="#231815"/><circle cx="5" r="2" fill="#231815"/>';
  }
}

export function person(index: number, mood: Mood, partyHat = false) {
  const [x, y] = TEAM[index];
  const hair = HAIR[(index * 5) % 6];
  const shirt = SHIRT[index % 6];
  const flip = index % 2 ? -1 : 1;
  const arms: Partial<Record<Mood, string>> = {
    yay: "M-16 34Q-27 20-22 4M16 34Q27 20 22 4",
    shock: "M-16 38Q-24 24-14 11M16 38Q24 24 14 11",
    point: `M${16 * flip} 40Q${26 * flip} 34 ${36 * flip} 26`,
  };
  const arm = arms[mood];
  // Bodies end behind the table, also in a jump; the back row stands higher, so its bodies are longer.
  const tall = 66 + TEAM[0][1] - y;
  return `<g transform="translate(${x} ${y})"><g class="scene-p scene-${mood}" data-i="${index}">
  ${index % 3 === 0 ? `<path d="M-17 0q0-20 17-20t17 20v18h-34Z" fill="${hair}"/>` : ""}
  <path d="M-20 ${38 + tall}V38q0-18 20-18t20 18v${tall}Z" fill="${shirt}"/><path d="M0 20q20 0 20 18v${tall}H8V38Q8 24 0 20Z" fill="#0b144022"/>
  <path d="M-5 9h10v13q-5 4-10 0Z" fill="${SKIN[(index * 2) % 5]}"/>
  <circle r="15.500" fill="${SKIN[(index * 2) % 5]}"/><path d="M-16-1Q-16-18 0-18T16-1Q9-9 0-9T-16-1Z" fill="${hair}"/>${eyesFor(mood)}${MOUTH[mood]}
  ${mood === "sneeze" ? '<path d="M-10 4q-3 0-3 3M10 4q3 0 3 3" stroke="#e8547a" stroke-width="3" stroke-linecap="round" fill="none"/><circle cy="4" r="3.500" fill="#f0506e"/>' : ""}
  ${arm ? `<path d="${arm}" stroke="${shirt}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="${arm}" stroke="#0b144018" stroke-width="8" stroke-linecap="round" fill="none"/>` : ""}
  ${partyHat ? '<path d="M-9-14 0-38 9-14Z" fill="#f25c8a"/><path d="M-6-22 5-25M-8-16 8-19" stroke="#ffd23f" stroke-width="3"/><circle cy="-38" r="4" fill="#ffd23f"/>' : ""}
  </g></g>`;
}

/* ---------- the robot ---------- */

const line = (d: string, width = 5) =>
  `<path d="${d}" fill="none" stroke="#121a3a" stroke-width="${width}" stroke-linecap="round"/>`;
const eye = (x: number, y: number, r = 7) => `<circle class="scene-eye" cx="${x}" cy="${y}" r="${r}" fill="#121a3a"/>`;

/** Per pose: the face, and the path of the arms. */
const POSES: Record<Pose, [string, string]> = {
  idle: [eye(62, 72) + eye(98, 72) + line("M68 86q12 10 24 0"), "M44 122Q28 132 30 146M116 122Q132 132 130 146"],
  think: [
    eye(68, 62) + eye(104, 62) + line("M58 50q9-6 17-1M96 47q9-3 16 3", 4) + line("M76 88q9-5 17 1"),
    "M44 122Q28 132 30 146M116 124Q134 122 106 103",
  ],
  carry: [eye(66, 72) + eye(102, 72) + line("M70 87q12 7 24-2"), "M44 124Q60 142 92 132M116 124Q124 136 134 132"],
  proud: [
    line("M54 73q8-10 16 0M90 73q8-10 16 0") + line("M64 85q16 14 32-1"),
    "M46 116Q16 122 34 140M114 116Q144 122 126 140",
  ],
  oops: [
    eye(62, 70, 8) +
      eye(98, 70, 8) +
      line("M71 91q4-6 9 0t9 0", 4) +
      '<path d="M121 40q9 12 0 17-9-5 0-17Z" fill="#8fd0ff"/>',
    "M44 118Q26 104 42 90M116 118Q134 104 118 90",
  ],
  cheer: [
    line("M55 72q7-10 14 0M91 72q7-10 14 0") + '<path d="M66 83h28c0 19-28 19-28 0Z" fill="#121a3a"/>',
    "M42 118Q18 108 20 80M118 118Q142 108 140 80",
  ],
};

export const robot = (pose: Pose) =>
  `<g transform="translate(-4 190) scale(.92)" class="scene-pose-${pose}"><ellipse cx="80" cy="164" rx="44" ry="6" fill="#0b144033"/><g class="scene-bob"><rect x="57" y="142" width="16" height="20" rx="8" fill="#17309e"/><rect x="87" y="142" width="16" height="20" rx="8" fill="#17309e"/><rect x="48" y="104" width="64" height="46" rx="20" fill="#2348e0"/><path d="M80 30V18" stroke="#17309e" stroke-width="6"/><path class="scene-star" transform="translate(80 10)" d="M0-12C2-4 4-2 12 0 4 2 2 4 0 12-2 4-4 2-12 0-4-2-2-4 0-12Z" fill="#ffd23f" stroke="#f5820a" stroke-width="2"/><rect x="31" y="30" width="98" height="84" rx="30" fill="#2348e0"/><path d="M100 30q29 2 29 30v24q0 28-29 30 14-8 14-30V60q0-22-14-30Z" fill="#17309e"/><rect x="42" y="43" width="76" height="58" rx="20" fill="#fff"/>${POSES[pose][0]}<path d="${POSES[pose][1]}" fill="none" stroke="#17309e" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;

/* ---------- cake ---------- */

/** Height of the table top, and where things on the table are centred. */
export const TABLE_TOP = 274;
export const TABLE_CENTRE = 258;

/** Splits a long cake text over two lines, at the space closest to the middle. */
function split(text: string): string[] {
  if (text.length < 13) return [text];
  const middle = text.length / 2;
  const space = [...text]
    .map((c, i) => (c === " " ? i : -1))
    .filter((i) => i > 0)
    .sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0];
  return space ? [text.slice(0, space), text.slice(space + 1)] : [text];
}

export type CakeSpec = { cake: boolean; taste: Taste; count: number; text: string; noNuts: boolean };

export function cake(spec: CakeSpec) {
  const top = TABLE_TOP;
  const cx = TABLE_CENTRE;
  if (!spec.cake) {
    // No cake asked for: a cactus.
    return `<g transform="translate(${cx} ${top}) scale(.55) translate(${-cx} ${-top})"><path d="M${cx - 22} ${top}l-5-30h54l-5 30Z" fill="#c9602f"/><rect x="${cx - 31}" y="${top - 36}" width="62" height="10" rx="4" fill="#e27a45"/><rect x="${cx - 17}" y="${top - 104}" width="34" height="70" rx="17" fill="#2f9e62"/><path d="M${cx + 14} ${top - 62}h16v-20M${cx - 14} ${top - 52}h-16v-18" fill="none" stroke="#2f9e62" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M${cx - 7} ${top - 92}v46M${cx + 6} ${top - 92}v46" stroke="#1f7547" stroke-width="2" stroke-dasharray="4 6"/><path d="M${cx - 13} ${top - 100} ${cx} ${top - 132} ${cx + 13} ${top - 100}Z" fill="#f25c8a"/></g>`;
  }
  const colours = {
    cream: ["#fff3dc", "#f25c8a"],
    choc: ["#7a4526", "#ffe9cf"],
    lemon: ["#ffe680", "#fff"],
    berry: ["#ffb3c9", "#fff"],
  }[spec.taste];
  const ink = spec.taste === "choc" ? "#fff" : "#8e1039";
  const n = spec.count;
  // More people: a wider cake with more layers.
  // Never narrower than a readable text needs.
  const layers = n < 25 ? 1 : n < 60 ? 4 : n < 150 ? 6 : 8;
  // Many layers make a tower, not a wall: Sanne's and Mark's faces stay free beside it.
  const widest = Math.max(...split(spec.text).map((l) => l.length));
  const baseWidth = Math.min(262, layers > 1 ? Math.max(108, widest * 7.5) : Math.max(96, 40 + n * 11));
  // Two lines of text need room under the icing.
  const baseHeight = split(spec.text).length > 1 ? 52 : n < 5 ? 30 : 44;
  const shrink = 0.09;
  let svg = "";
  let y = top;
  for (let i = 0; i < layers; i++) {
    const width = baseWidth * (1 - i * shrink);
    const x = cx - width / 2;
    // However many layers, there is room for a speech bubble above the top.
    const height = i ? 90 / (layers - 1) : baseHeight;
    y -= height;
    const drips = Math.max(2, Math.round(width / 18));
    const step = width / drips;
    let icing = `M${x} ${y + 6}q0-6 6-6h${width - 12}q6 0 6 6v5`;
    for (let j = 0; j < drips; j++) icing += `q${-step / 2} ${j % 2 ? 13 : 7} ${-step} 0`;
    svg += `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="6" fill="${colours[0]}"/><rect x="${x + width * 0.86}" y="${y}" width="${width * 0.14}" height="${height}" rx="6" fill="#5a1f0a22"/><path d="${icing}Z" fill="${colours[1]}"/>`;
    if (!i) {
      const lines = split(spec.text);
      const size = Math.min(19, (width * 0.9) / (Math.max(...lines.map((l) => l.length)) * 0.56), lines.length > 1 ? 15 : 19);
      const texts = lines
        .map(
          (l, j) =>
            `<text x="${cx}" y="${y + (baseHeight + 13) / 2 + size * 0.36 + (j - (lines.length - 1) / 2) * size * 0.98}">${esc(l)}</text>`,
        )
        .join("");
      svg += `<g class="scene-cake-text" ${DISPLAY_FONT} font-size="${size}" fill="${ink}" text-anchor="middle">${texts}</g>`;
    }
  }
  const topWidth = baseWidth * (1 - (layers - 1) * shrink);
  if (!spec.noNuts) {
    for (let i = 0; i < 14; i++) {
      const x = cx - topWidth * 0.45 + (topWidth * 0.9 * (i % 7)) / 6;
      const nutY = y - 3 - (i > 6 ? 4 : 0);
      // The second row rests on the first: no nut hangs in the air.
      svg += `<ellipse cx="${x + (i > 6 ? Math.min(7, topWidth * 0.05) : 0)}" cy="${nutY}" rx="5" ry="3.600" fill="#a8622a" stroke="#6e3a14" transform="rotate(${((i * 37) % 60) - 30} ${x} ${nutY})"/>`;
    }
  }
  for (let i = -1; i < 2; i++) {
    const x = cx + i * Math.min(18, topWidth / 4);
    svg += `<path d="M${x} ${y}v-14" stroke="#1f9fd6" stroke-width="4"/><path d="M${x} ${y - 25}q6 8 0 10-6-2 0-10Z" fill="#f5820a"/>`;
  }
  return `<ellipse cx="${cx}" cy="${top}" rx="${baseWidth / 2 + 10}" ry="6" fill="#fff"/>${svg}`;
}

/** The closed box the robot carries in. */
export function cakeBox() {
  const top = TABLE_TOP;
  const cx = TABLE_CENTRE;
  return `<g class="scene-box"><rect x="${cx - 48}" y="${top - 62}" width="96" height="62" rx="5" fill="#fff"/><path d="M${cx + 26} ${top - 62}h17q5 0 5 5v57h-22Z" fill="#cbd6f5"/><rect x="${cx - 53}" y="${top - 70}" width="106" height="16" rx="5" fill="#f25c8a"/><path d="M${cx} ${top - 70}v70" stroke="#f25c8a" stroke-width="10"/></g>`;
}

/* ---------- the office ---------- */

export const clockFace = (x: number, y: number, hour: number) =>
  `<g transform="translate(${x} ${y})"><circle r="19" fill="#fff" stroke="#17309e" stroke-width="4"/><g transform="rotate(${(hour % 12) * 30})"><path class="scene-hh" d="M0 0V-9" stroke="#121a3a" stroke-width="3.500" stroke-linecap="round"/></g><g transform="rotate(${(hour % 1) * 360})"><path class="scene-mm" d="M0 0V-13" stroke="#121a3a" stroke-width="2.500" stroke-linecap="round"/></g></g>`;

/** A day of the tear-off calendar. */
export const sheet = (x: number, y: number, day: string) =>
  `<g transform="translate(${x} ${y})"><rect width="100" height="46" rx="8" fill="#fff"/><path d="M0 15V8q0-8 8-8h84q8 0 8 8v7Z" fill="#f25c8a"/><text x="50" y="36" text-anchor="middle" ${DISPLAY_FONT} font-size="17" fill="#121a3a">${esc(day)}</text></g>`;

/** Tall: above the calendar and the screen is free wall, where the robot’s speech bubble hangs. */
export const walls =
  '<rect y="-200" width="400" height="560" fill="#cddaff"/><path d="M0-200H400V62L0 150Z" fill="#dbe5ff"/><rect y="290" width="400" height="70" fill="#e9a873"/><path d="M0 290h400v8H0Z" fill="#c98450"/>';

/** The cord of the bunting: two curves, each given by its start, bend and end. */
const CORD = "M122 70Q200 104 280 74T400 80";
const CURVES = [
  [122, 70, 200, 104, 280, 74],
  [280, 74, 360, 44, 400, 80],
];

/** Flags from the knot to the wall, both top corners on the cord. */
const flags = CURVES.flatMap(([x0, y0, x1, y1, x2, y2], curve) => {
  const at = (t: number) =>
    [x0 * (1 - t) ** 2 + 2 * x1 * t * (1 - t) + x2 * t ** 2, y0 * (1 - t) ** 2 + 2 * y1 * t * (1 - t) + y2 * t ** 2]
      .map((n) => Math.round(n * 10) / 10);
  const count = curve ? 4 : 6;
  return Array.from({ length: count }, (_, i) => {
    const [left, right] = [at((i + 0.2) / count), at((i + 0.8) / count)];
    const tip = [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2 + 15];
    return `<path d="M${left}L${right} ${tip}Z" fill="${SHIRT[(curve * 6 + i) % 6]}"/>`;
  });
}).join("");

/** The office with window, bunting, calendar and clock. `uid` keeps the gradient id unique on the page. */
export function office(day: string, hour: number, dark: boolean, uid: string) {
  const sky = dark ? "#141b4a" : hour < 8 || hour > 17 ? "#ffb98a" : "#8fd0ff";
  const gradient = `scene-sky-${uid}`;
  const weather = dark
    ? '<path d="M84 100a11 11 0 1 0 10 17 9 9 0 0 1-10-17Z" fill="#ffe9a8"/><circle cx="45" cy="106" r="1.500" fill="#fff"/><circle cx="60" cy="122" r="1.500" fill="#fff"/>'
    : '<circle cx="88" cy="109" r="9" fill="#ffd23f"/><path d="M38 124q2-9 11-7 6-8 13 1 8 0 7 6Z" fill="#fff"/>';
  return `<defs><linearGradient id="${gradient}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${dark ? "#33408a" : "#e9f6ff"}"/></linearGradient></defs>${walls}
  <g transform="translate(0 -130)"><rect x="22" y="84" width="92" height="84" rx="8" fill="#fff"/><rect x="29" y="91" width="78" height="70" rx="4" fill="url(#${gradient})"/>
  ${weather}
  <path d="M29 161v-16h13v-9h16v14h14v-20h15v14h20v17Z" fill="${dark ? "#0d1236" : "#6b8fd0"}"/><path d="M68 91v70M29 126h78" stroke="#fff" stroke-width="4"/></g>
  <g transform="translate(0 -70)"><circle cx="122" cy="70" r="4" fill="#17309e"/><path d="${CORD}" fill="none" stroke="#7d97f2" stroke-width="2"/>${flags}</g>
  ${sheet(288, -86, day)}${clockFace(262, -60, hour)}`;
}

export const table = `<path d="M130 286h14v62h-14ZM368 286h14v62h-14Z" fill="#a86a3c"/><rect x="116" y="${TABLE_TOP}" width="278" height="17" rx="7" fill="#f7c999"/><path d="M116 ${TABLE_TOP + 10}h278q0 7-7 7H123q-7 0-7-7Z" fill="#d89a63"/>`;

/* ---------- visitors ---------- */

export const mouse =
  '<g class="scene-mouse"><ellipse cx="352" cy="262" rx="17" ry="12" fill="#a9b2cf"/><circle cx="337" cy="255" r="10" fill="#a9b2cf"/><circle cx="341" cy="245" r="6.500" fill="#a9b2cf"/><circle cx="341" cy="245" r="3.500" fill="#ffb3c9"/><circle cx="333" cy="253" r="1.800" fill="#121a3a"/><circle cx="327" cy="257" r="2.200" fill="#f25c8a"/><path d="M368 264q14 4 14-10" stroke="#ffb3c9" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M335 246 340 229 346 243Z" fill="#ffd23f"/></g>';

/** Pieter calling in from the beach, on a laptop. */
export const laptop =
  '<g><rect x="296" y="232" width="46" height="42" rx="6" fill="#17309e"/><rect x="300" y="236" width="38" height="34" rx="3" fill="#8fd0ff"/><path d="M300 262h38v5q0 3-3 3h-32q-3 0-3-3Z" fill="#ffd98a"/><circle cx="319" cy="253" r="8" fill="#f9d9bf"/><path d="M311 251q0-9 8-9t8 9Z" fill="#c9762b"/><path d="M312 251h6v4h-6ZM320 251h6v4h-6Z" fill="#121a3a"/><path d="M316 258q3 2 6 0" stroke="#3a2418" stroke-width="1.500" fill="none"/></g>';

export const confetti = () =>
  Array.from(
    { length: 54 },
    // Spread over the width and the height, so the pieces never fall in a string.
    (_, i) => `<rect x="${(i * 151) % 394}" y="${-12 - ((i * 67) % 180)}" width="6" height="10" rx="1.500" fill="${SHIRT[i % 6]}"/>`,
  ).join("");

/* ---------- screen and paper roll (Monday overview) ---------- */

export type BoardSpec = { overview: boolean; who: boolean; away: boolean; secret: boolean; long: boolean; total: number };

/** The screen on the wall; null shows it empty. */
export function board(spec: BoardSpec | null) {
  const lines: { text: string; colour?: string }[] = [];
  let title = "Deze week";
  if (spec && !spec.overview) {
    title = "Ode aan de week";
    lines.push(
      { text: "O week, o week, zo lang en breed," },
      { text: "de offerte ligt, de klant die weet" },
      { text: "nog niet dat Noord iets verschuift." },
      { text: "Het printerpapier is op. Het stuift." },
    );
  } else if (spec) {
    if (spec.who) lines.push({ text: "Sanne: offerte Zuid, dinsdag" }, { text: "Mark: planning Noord, woensdag" });
    else lines.push({ text: "Iemand maakt de offerte" }, { text: "Iemand doet de planning" });
    lines.push(
      spec.away
        ? { text: "Pieter vrij, Joost belt de klant" }
        : { text: "Pieter: klant bellen, vandaag", colour: "#8e1039" },
    );
    lines.push(
      spec.secret
        ? { text: spec.who ? "Noor: facturen versturen, vrijdag" : "Iemand verstuurt vrijdag de facturen" }
        : { text: "Donderdag: verrassingsfeest Fatima!", colour: "#c2185b" },
    );
    if (spec.long) lines.push({ text: `Verder: ${spec.total - 5} punten`, colour: "#4a5478" });
  }
  // Room between the lines; five of them (a long list) only fit closer together and smaller.
  const [size, pitch] = lines.length > 4 ? [16, 17] : [18, 22];
  const content = spec
    ? `<g class="scene-board-text"><text x="30" y="-39" ${DISPLAY_FONT} font-size="17" fill="#2348e0">${title}</text>${lines
        .map(
          (l, i) =>
            `<text x="30" y="${-16 + i * pitch}" ${BODY_FONT} font-size="${size}" fill="${l.colour ?? "#121a3a"}">${l.text}</text>`,
        )
        .join("")}</g>`
    : `<text x="200" y="5" text-anchor="middle" ${DISPLAY_FONT} font-size="18" fill="#2348e0">Hier komt je overzicht</text>`;
  // High enough for a two-line speech bubble between the screen and the heads.
  return `<g transform="translate(0 -30)"><rect x="12" y="-64" width="376" height="130" rx="10" fill="#17309e"/><rect x="18" y="-58" width="364" height="118" rx="6" fill="#fff"/>${content}</g>`;
}

export const paperRoll = `<g class="scene-roll"><path d="M210 ${TABLE_TOP}h64v48q0 12-30 14H96q-22 1-22 10t22 9h210v-10" fill="none" stroke="none"/><path d="M206 ${TABLE_TOP - 2}h66v62q0 8-8 8H214q-8 0-8-8Z" fill="#fff"/><path d="M206 334q0-12 12-12h190v20H206Z" fill="#f3f6ff"/><path d="M206 332h202M216 ${TABLE_TOP + 8}h46M216 ${TABLE_TOP + 18}h38M216 ${TABLE_TOP + 28}h46M216 ${TABLE_TOP + 38}h30M216 ${TABLE_TOP + 48}h46" stroke="#9fb0e6" stroke-width="3"/><circle cx="196" cy="334" r="16" fill="#fff"/><path d="M196 334m-10 0a10 10 0 1 1 10 10m-5-10a5 5 0 1 1 5 5" fill="none" stroke="#9fb0e6" stroke-width="2.500"/></g>`;
