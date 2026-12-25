import type { Persona } from "@/content/types";
import type { Focus } from "@/lib/focus";
import type { Goal } from "@/lib/sync";

export type OptionIconName = Persona | Focus | `goal-${Goal}`;

const clock = (hand: string) => (
  <>
    <circle cx="12" cy="12" r="9" />
    <path d={hand} />
  </>
);

/** Small line drawings for the start questions. */
const art: Record<OptionIconName, React.ReactNode> = {
  kantoor: <path d="M4 8h16v12H4zM9 8V5h6v3M4 13h16" />,
  student: <path d="M2 9l10-5 10 5-10 5zM6 11.5V17c3 2.5 9 2.5 12 0v-5.5M22 9v6" />,
  mail: <path d="M3 6h18v13H3zM3 7l9 7 9-7" />,
  samenvatten: <path d="M4 5h16M4 9h16M4 13h16M8 18h8" />,
  overzicht: <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 15l2.5 2.5L16 13" />,
  snappen: <path d="M12 3a6 6 0 0 1 3.5 10.9V16h-7v-2.1A6 6 0 0 1 12 3zM9.5 19h5M10.5 21.5h3" />,
  "goal-5": clock("M12 12V5M12 12l3-5"),
  "goal-10": clock("M12 12V5M12 12l6-3.5"),
  "goal-15": clock("M12 12V5M12 12h7"),
};

export function OptionIcon({ name }: { name: OptionIconName }) {
  return (
    <span className="chip chip-accent">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {art[name]}
      </svg>
    </span>
  );
}
