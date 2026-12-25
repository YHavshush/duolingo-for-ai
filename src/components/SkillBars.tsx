import type { Progress } from "@/lib/progress";
import { SKILLS, skillLabels, skillLevel, skillXp } from "@/lib/skills";

/** The four skills in two columns, for a result screen. */
export function SkillBars({ progress }: { progress: Progress }) {
  const xp = skillXp(progress);
  return (
    <section className="card !py-2" aria-label="Vaardigheden">
      <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
        {SKILLS.map((id) => {
          const skill = skillLevel(xp[id]);
          return (
            <li key={id} className="flex flex-col gap-1">
              <span className="text-xs font-extrabold whitespace-nowrap">{skillLabels[id]}</span>
              {/* .track grows with flex: 1, so it needs a row of its own. */}
              <div className="flex items-center gap-2">
                <div
                  className="track"
                  role="progressbar"
                  aria-label={skillLabels[id]}
                  aria-valuenow={skill.pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <i style={{ width: `${skill.pct}%` }} />
                </div>
                <span className="text-xs font-extrabold text-ink-muted">Niv. {skill.level}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
