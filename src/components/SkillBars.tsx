import type { Progress } from "@/lib/progress";
import { SKILLS, skillLabels, skillLevel, skillXp, type Skill } from "@/lib/skills";

export function SkillBars({ progress, focus }: { progress: Progress; focus: Skill | null }) {
  const xp = skillXp(progress);
  return (
    <section className="card flex flex-col gap-3" aria-labelledby="skills">
      <h2 id="skills" className="text-lg">
        Vaardigheden
      </h2>
      <ul className="flex flex-col gap-3">
        {SKILLS.map((id) => {
          const skill = skillLevel(xp[id]);
          return (
            <li key={id} className="flex flex-col gap-1">
              <div className="flex justify-between gap-2 text-sm font-extrabold">
                <span>
                  {skillLabels[id]}
                  {focus === id && <span className="text-accent-ink"> · jouw doel</span>}
                </span>
                <span className="text-ink-muted">Niveau {skill.level}</span>
              </div>
              {/* .track grows with flex: 1, so it needs a row of its own. */}
              <div className="flex">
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
              </div>
              <small className="text-xs text-ink-muted">
                {skill.next === null
                  ? `${skill.xp} XP, hoogste niveau`
                  : `${skill.xp - skill.from} van ${skill.next - skill.from} XP naar niveau ${skill.level + 1}`}
              </small>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
