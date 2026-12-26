import type { ReactNode } from "react";
import type { Moment, MomentId } from "@/lib/moments";
import { Icon } from "./icons";
import { Flame } from "./ui";

const art: Record<MomentId, { icon: ReactNode; chip: string }> = {
  streak: { icon: <Flame size={22} />, chip: "chip-flame" },
  "first-level": { icon: <Icon name="spark" />, chip: "chip-accent" },
  perfect: { icon: <Icon name="star" />, chip: "chip-flame" },
  goal: { icon: <Icon name="target" />, chip: "chip-success" },
  skill: { icon: <Icon name="up" />, chip: "chip-accent" },
  section: { icon: <Icon name="cup" />, chip: "chip-flame" },
  "all-done": { icon: <Icon name="cup" />, chip: "chip-flame" },
};

/** What this lesson unlocked, one row each. */
export function MomentList({ moments, gap = "gap-3 short:gap-2.5" }: { moments: Moment[]; gap?: string }) {
  if (moments.length === 0) return null;
  return (
    <ul className={`flex w-full flex-col text-left ${gap}`} aria-label="Bereikt">
      {moments.map((m, i) => (
        <li key={m.text} className="card rise flex items-center gap-3 !py-3 short:!py-1.5 short:text-base" style={{ animationDelay: `${0.3 + i * 0.15}s` }}>
          <span className={`chip ${art[m.id].chip}`} aria-hidden="true">
            {art[m.id].icon}
          </span>
          <span className="min-w-0 font-extrabold leading-snug text-pretty">{m.text.replace(" XP", "\u00a0XP")}</span>
        </li>
      ))}
    </ul>
  );
}
