/**
 * The robot, the app's only character (see docs/decisions.md for where it appears).
 * Colours follow the accent; the face is a screen in the surface colour, so it works in dark mode.
 */
export type Pose = "idle" | "wave" | "think" | "carry" | "proud" | "oops" | "cheer";

const ink = "var(--color-ink)";
const strong = "var(--color-accent-strong)";
const soft = "var(--color-accent-border)";
const accent = "var(--color-accent)";

const Line = ({ d, w = 5 }: { d: string; w?: number }) => (
  <path d={d} fill="none" stroke={ink} strokeWidth={w} strokeLinecap="round" />
);
const Eyes = ({ x1, x2, y, r = 7 }: { x1: number; x2: number; y: number; r?: number }) => (
  <g className="bot-eyes" fill={ink}>
    <circle cx={x1} cy={y} r={r} />
    <circle cx={x2} cy={y} r={r} />
  </g>
);
const Spark = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0-12C2-4 4-2 12 0 4 2 2 4 0 12-2 4-4 2-12 0-4-2-2-4 0-12Z"
    fill="var(--color-flame-core)"
    stroke="var(--color-flame)"
    strokeWidth="2"
  />
);

const restLeft = "M44 122Q28 132 30 146";
const restRight = "M116 122Q132 132 130 146";
const smile = <Line d="M68 86q12 10 24 0" />;

type PoseParts = { label: string; face: React.ReactNode; arms: [string, string]; extra?: React.ReactNode };

const poses: Record<Pose, PoseParts> = {
  idle: {
    label: "Robot",
    face: (
      <>
        <Eyes x1={62} x2={98} y={72} />
        {smile}
      </>
    ),
    arms: [restLeft, restRight],
  },
  wave: {
    label: "Zwaaiende robot",
    face: (
      <>
        <Eyes x1={62} x2={98} y={72} />
        {smile}
      </>
    ),
    arms: [restLeft, "M116 118Q142 108 139 78"],
  },
  think: {
    label: "Robot die meedenkt",
    face: (
      <>
        <Eyes x1={68} x2={104} y={66} />
        <Line d="M58 54q9-6 17-1M96 51q9-3 16 3" w={4} />
        <Line d="M76 89q9-5 17 1" />
      </>
    ),
    arms: [restLeft, "M116 124Q134 122 106 103"],
    extra: (
      <>
        <circle cx="136" cy="34" r="4" fill={soft} />
        <circle cx="143" cy="20" r="6" fill={soft} />
        <circle cx="152" cy="5" r="5" fill={soft} />
      </>
    ),
  },
  carry: {
    label: "Robot die iets draagt",
    face: (
      <>
        <Eyes x1={66} x2={102} y={70} />
        <Line d="M70 86q12 7 24-2" />
      </>
    ),
    arms: ["M46 122Q40 140 62 134", "M114 122Q120 140 98 134"],
    // A box with a saved star, held in front.
    extra: (
      <>
        <rect x="60" y="116" width="40" height="30" rx="7" fill="var(--color-flame-core)" />
        <rect x="60" y="124" width="40" height="6" fill="var(--color-flame)" />
        <circle cx="62" cy="134" r="6" fill={strong} />
        <circle cx="98" cy="134" r="6" fill={strong} />
      </>
    ),
  },
  proud: {
    label: "Trotse robot",
    face: (
      <>
        <Line d="M54 73q8-10 16 0M90 73q8-10 16 0" />
        <Line d="M64 84q16 14 32-1" />
      </>
    ),
    arms: ["M46 116Q16 122 36 140", "M114 116Q144 122 124 140"],
    extra: <Spark x={142} y={30} s={0.8} />,
  },
  oops: {
    label: "Geschrokken robot",
    face: (
      <>
        <Eyes x1={62} x2={98} y={69} r={8} />
        <Line d="M71 91q4-6 9 0t9 0" w={4} />
      </>
    ),
    arms: ["M44 118Q26 108 36 90", "M116 118Q134 108 124 90"],
    extra: <path d="M136 34q10 13 0 19-10-6 0-19Z" fill="#8fd0ff" />,
  },
  cheer: {
    label: "Juichende robot",
    face: (
      <>
        <Line d="M55 72q7-10 14 0M91 72q7-10 14 0" />
        <path d="M66 83h28c0 19-28 19-28 0Z" fill={ink} />
      </>
    ),
    arms: ["M42 118Q18 108 20 80", "M118 118Q142 108 140 80"],
    extra: (
      <>
        <Spark x={22} y={36} s={0.9} />
        <Spark x={140} y={30} s={0.7} />
      </>
    ),
  },
};

export function Mascot({
  pose,
  className = "",
  decorative = false,
}: {
  pose: Pose;
  className?: string;
  /** True when text next to it already says it all. */
  decorative?: boolean;
}) {
  const { label, face, arms, extra } = poses[pose];
  return (
    <svg
      viewBox="0 -6 160 176"
      className={className}
      data-pose={pose}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": label })}
    >
      <ellipse cx="80" cy="164" rx="44" ry="6" fill="var(--color-bot-shadow)" />
      <g className="bot-body">
        <rect x="57" y="142" width="16" height="20" rx="8" fill={strong} />
        <rect x="87" y="142" width="16" height="20" rx="8" fill={strong} />
        <rect x="48" y="104" width="64" height="46" rx="20" fill={accent} />
        <path d="M94 104q18 2 18 20v6q0 18-18 20 8-10 8-22v-4q0-12-8-20Z" fill={strong} />
        <g transform={pose === "think" ? "rotate(-5 80 108)" : undefined}>
          <path d="M80 30V18" stroke={strong} strokeWidth="6" strokeLinecap="round" />
          <g className={pose === "think" ? "bot-twinkle" : undefined}>
            <Spark x={80} y={10} s={1} />
          </g>
          <rect x="31" y="30" width="98" height="84" rx="30" fill={accent} />
          {/* The darker right side gives the head its depth. */}
          <path d="M100 30q29 2 29 30v24q0 28-29 30 14-8 14-30V60q0-22-14-30Z" fill={strong} />
          <rect x="42" y="43" width="76" height="58" rx="20" fill="var(--color-surface)" />
          {face}
        </g>
        {arms.map((d, i) => (
          <path
            key={d}
            d={d}
            className={pose === "wave" && i === 1 ? "bot-wave" : undefined}
            fill="none"
            stroke={strong}
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {extra}
      </g>
    </svg>
  );
}
