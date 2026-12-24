import type { Persona } from "@/content/types";
import type { Skill } from "@/lib/skills";
import type { Goal } from "@/lib/sync";

export type OptionIconName = Persona | Skill | `goal-${Goal}`;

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
  vragen: <path d="M4 5h16v11H11l-5 4v-4H4zM10 9a2 2 0 1 1 2.5 2c-.5.3-.5.7-.5 1M12 14h.01" />,
  bijsturen: <path d="M5 8h11l-3-3M19 16H8l3 3M16 8l-3 3M8 16l3-3" />,
  checken: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5 21 21M7.5 10.5l2.2 2.2 3.8-4" />
    </>
  ),
  kiezen: <path d="M12 3l2.6 5.6 6 .7-4.4 4.1 1.2 6-5.4-3-5.4 3 1.2-6L3.4 9.3l6-.7z" />,
  "goal-5": clock("M12 12V5M12 12l3-5"),
  "goal-10": clock("M12 12V5M12 12l7 3"),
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
