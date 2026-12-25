import s from "./welkom.module.css";

/** Original drawings for the landing page: a street of gabled houses and the road through the day. */

type Palette = {
  far: string[];
  near: string[];
  farWindow: () => string;
  window: (n: number) => string;
  quay: string;
  trunk: string;
  leaf: string[];
};

const day: Palette = {
  far: ["#f7c3ad", "#f3b59f", "#f9d0b8"],
  near: ["#d9583b", "#2f6fd0", "#f0a03c", "#a83e5b", "#3a8f7a"],
  farWindow: () => "#fff3e2",
  window: (n: number) => (n % 3 ? "#fff" : "#ffe9a8"),
  quay: "#8fb0ea",
  trunk: "#7a4526",
  leaf: ["#3f9d63", "#2f8250"],
};
const dark: Palette = {
  far: ["#34459c", "#3a4caa", "#2f3f90"],
  near: ["#16205a", "#1a2768", "#121b50"],
  farWindow: () => "#5a6cc8",
  window: (n) => (n % 3 ? "#ffd98a" : "#2f3f90"),
  quay: "#0f1848",
  trunk: "#0c1340",
  leaf: ["#14205c", "#0f1a4e"],
};

type Gable = "steps" | "point" | "bell";
const gables: Gable[] = ["steps", "point", "bell"];

function outline(g: Gable, x: number, y: number, w: number, base: number) {
  if (g === "steps")
    return `M${x} ${y}h${w * 0.18}v-16h${w * 0.14}v-16h${w * 0.36}v16h${w * 0.14}v16h${w * 0.18}V${base}H${x}Z`;
  if (g === "point") return `M${x} ${y}L${x + w / 2} ${y - w * 0.62}L${x + w} ${y}V${base}H${x}Z`;
  return `M${x} ${y}q${w * 0.2} -4 ${w * 0.22} -26q${w * 0.06} -20 ${w * 0.28} -20t${w * 0.28} 20q${w * 0.02} 22 ${w * 0.22} 26V${base}H${x}Z`;
}

function House(p: { x: number; w: number; h: number; base: number; fill: string; gable: Gable; win: (n: number) => string }) {
  const y = p.base - p.h;
  const columns = p.w > 80 ? 3 : 2;
  const ww = p.w / (columns * 2 + 0.6);
  return (
    <>
      <path d={outline(p.gable, p.x, y, p.w, p.base)} fill={p.fill} />
      {Array.from({ length: Math.floor(p.h / 46) }, (_, r) =>
        Array.from({ length: columns }, (_, c) => (
          <rect key={`${r}-${c}`} x={p.x + ww * 0.8 + c * ww * 2} y={y + 14 + r * 46} width={ww} height="26" rx="3" fill={p.win(r + c + p.x)} />
        )),
      )}
    </>
  );
}

/** A row of houses from left to right with widths and heights that repeat without looking like it. */
function row(from: number, gap: number, width: (i: number) => number) {
  const out: { i: number; x: number; w: number }[] = [];
  for (let x = from, i = 0; x < 1230; i++) {
    out.push({ i, x, w: width(i) });
    x += width(i) + gap;
  }
  return out;
}

export function Town({ night = false }: { night?: boolean }) {
  const p = night ? dark : day;
  return (
    <svg className={s.town} viewBox="0 0 1200 420" aria-hidden="true">
      {night ? (
        <>
          <path d="M880 110a48 48 0 1 0 44 74 40 40 0 0 1-44-74Z" fill="#ffe9a8" />
          <g fill="#fff">
            <circle cx="150" cy="120" r="3" />
            <circle cx="320" cy="170" r="2" />
            <circle cx="1010" cy="100" r="2.5" />
          </g>
        </>
      ) : (
        <>
          <circle cx="840" cy="205" r="70" fill="#ffb13d" />
          <circle cx="840" cy="205" r="100" fill="#ffb13d" opacity=".25" />
        </>
      )}
      {row(-20, 2, (i) => 62 + ((i * 37) % 34)).map(({ i, x, w }) => (
        <House key={x} x={x} w={w} h={120 + ((i * 53) % 70)} base={350} fill={p.far[i % 3]} gable={gables[(i * 2) % 3]} win={p.farWindow} />
      ))}
      {row(-30, 3, (i) => 84 + ((i * 29) % 40))
        .filter(({ x, w }) => !(x + w > 470 && x < 730))
        .map(({ i, x, w }) => (
          <House key={x} x={x} w={w} h={110 + ((i * 61) % 80)} base={380} fill={p.near[i % p.near.length]} gable={gables[(i + 1) % 3]} win={p.window} />
        ))}
      <rect y="372" width="1200" height="60" fill={p.quay} />
      <path d="M520 430Q560 395 575 350H625Q640 395 680 430Z" fill="#fff" />
      <path d="M600 352V430" stroke="#7d97f2" strokeWidth="5" strokeDasharray="12 12" />
      {[430, 770, 90, 1120].map((x) => (
        <g key={x}>
          <rect x={x - 5} y="318" width="10" height="60" fill={p.trunk} />
          <circle cx={x} cy="296" r="38" fill={p.leaf[0]} />
          <path d={`M${x} 258a38 38 0 0 1 0 76q22-38 0-76Z`} fill={p.leaf[1]} />
        </g>
      ))}
    </svg>
  );
}

/** On a phone the road runs along the left side: this bend brings it there from the middle of the street. */
export function Turn() {
  return (
    <svg className={s.turn} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {[
        { colour: "#9fb2ec", width: 30 },
        { colour: "#fff", width: 24 },
        { colour: "#7d97f2", width: 3, dash: "14 14" },
      ].map(({ colour, width, dash }) => (
        <path key={colour} d="M100 0C100 55 0 45 0 100" stroke={colour} strokeWidth={width} strokeDasharray={dash} />
      ))}
    </svg>
  );
}

/** The road of one stop: it enters and leaves in the middle and bends to the side of its time. The last one stops there. */
export function Road({ left, end = false }: { left: boolean; end?: boolean }) {
  const wide = left ? 26 : 74;
  const narrow = left ? 30 : 70;
  const paths = [
    { view: s.wide, d: `M50 0C50 25 ${wide} 25 ${wide} 50${end ? "" : "S50 75 50 100"}`, widths: [58, 50, 5] },
    // On a phone the time sits near the top, so the last stretch is a short straight piece down to it.
    { view: end ? `${s.narrow} ${s.last}` : s.narrow, d: end ? "M50 0V100" : `M50 0V6C50 16 ${narrow} 14 ${narrow} 24S50 40 50 50V100`, widths: [30, 24, 3] },
  ];
  return (
    <>
      {paths.map(({ view, d, widths }) => (
        <svg key={view} className={view} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={d} stroke="#9fb2ec" strokeWidth={widths[0]} />
          <path d={d} stroke="#fff" strokeWidth={widths[1]} />
          <path d={d} stroke="#7d97f2" strokeWidth={widths[2]} strokeDasharray="14 14" />
        </svg>
      ))}
    </>
  );
}
