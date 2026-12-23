/**
 * The robot. Only used on the result screen (cheer), next to the streak (neutral)
 * and as help after a wrong answer (think). Colours follow the accent.
 */
type Pose = "neutral" | "cheer" | "think";

const ink = "var(--color-ink)";
const strong = "var(--color-accent-strong)";
const soft = "var(--color-accent-border)";
const accent = "var(--color-accent)";

const Limb = ({ d }: { d: string }) => <path d={d} fill="none" stroke={strong} strokeWidth="11" strokeLinecap="round" />;
const Smile = ({ d }: { d: string }) => <path d={d} fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />;
const Spark = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0-12C2-4 4-2 12 0 4 2 2 4 0 12-2 4-4 2-12 0-4-2-2-4 0-12Z"
    fill="var(--color-flame-core)"
    stroke="var(--color-flame)"
    strokeWidth="2"
  />
);

const poses: Record<Pose, { label: string; tilt: number; arms: string[]; face: React.ReactNode; extra?: React.ReactNode }> = {
  neutral: {
    label: "Robot",
    tilt: 0,
    arms: ["M44 122Q28 132 30 146", "M116 122Q132 132 130 146"],
    face: (
      <>
        <circle cx="62" cy="72" r="7" fill={ink} />
        <circle cx="98" cy="72" r="7" fill={ink} />
        <Smile d="M68 86q12 10 24 0" />
      </>
    ),
  },
  cheer: {
    label: "Juichende robot",
    tilt: 0,
    arms: ["M42 118Q18 108 20 80", "M118 118Q142 108 140 80"],
    face: (
      <>
        <Smile d="M55 72q7-10 14 0" />
        <Smile d="M91 72q7-10 14 0" />
        <path d="M66 83h28c0 19-28 19-28 0Z" fill={ink} />
      </>
    ),
    extra: (
      <>
        <Spark x={22} y={36} s={0.9} />
        <Spark x={140} y={30} s={0.7} />
      </>
    ),
  },
  think: {
    label: "Robot die meedenkt",
    tilt: -7,
    arms: ["M44 122Q28 132 30 146", "M116 124Q132 122 104 103"],
    face: (
      <>
        <circle cx="66" cy="68" r="7" fill={ink} />
        <circle cx="102" cy="68" r="7" fill={ink} />
        <Smile d="M72 89q10-4 18 0" />
      </>
    ),
    extra: (
      <>
        <circle cx="134" cy="38" r="4" fill={soft} />
        <circle cx="142" cy="23" r="6" fill={soft} />
        <circle cx="152" cy="6" r="5" fill={soft} />
      </>
    ),
  },
};

export function Mascot({ pose, className = "" }: { pose: Pose; className?: string }) {
  const { label, tilt, arms, face, extra } = poses[pose];
  return (
    <svg viewBox="0 -6 160 176" className={className} role="img" aria-label={label}>
      <ellipse cx="80" cy="164" rx="40" ry="5" fill={soft} opacity=".45" />
      <rect x="57" y="142" width="16" height="20" rx="8" fill={strong} />
      <rect x="87" y="142" width="16" height="20" rx="8" fill={strong} />
      {arms.map((d) => (
        <Limb key={d} d={d} />
      ))}
      <rect x="48" y="104" width="64" height="46" rx="20" fill={accent} />
      <g transform={`rotate(${tilt} 80 108)`}>
        <path d="M80 30V18" stroke={strong} strokeWidth="6" strokeLinecap="round" />
        <Spark x={80} y={10} s={1} />
        <rect x="31" y="30" width="98" height="84" rx="30" fill={accent} />
        <rect x="42" y="43" width="76" height="58" rx="20" fill="var(--color-surface)" />
        {face}
      </g>
      {extra}
    </svg>
  );
}
