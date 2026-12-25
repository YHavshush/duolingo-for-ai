import type { Progress } from "@/lib/progress";
import { SKILLS, skillLabels, skillLevel, skillLine, skillXp, type Skill } from "@/lib/skills";
import { Icon, type IconName } from "./icons";

const icons: Record<Skill, IconName> = { vragen: "chat", bijsturen: "up", checken: "look", kiezen: "fork" };

/** What you can do now, per skill. A skill has no highest level. */
export function SkillCards({ progress }: { progress: Progress }) {
  const xp = skillXp(progress);
  return (
    <section aria-labelledby="skills">
      <h2 id="skills" className="mx-1 mb-2 text-lg">
        Wat je al kunt
      </h2>
      <ul className="flex flex-col gap-2.5">
        {SKILLS.map((id) => {
          const skill = skillLevel(xp[id]);
          return (
            <li key={id} className={`skill skill-${id}`}>
              <span className="skill-icon">
                <Icon name={icons[id]} size={30} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-base">{skillLabels[id]}</h3>
                  <span className="text-sm font-extrabold whitespace-nowrap">Niveau {skill.level}</span>
                </div>
                <p className="text-sm leading-snug">{skillLine(progress, id)}</p>
                <div className="skill-bar" aria-hidden="true">
                  <i style={{ width: `${skill.pct}%` }} />
                </div>
                <p className="mt-1 text-xs font-bold">
                  Nog {skill.next - skill.xp} XP tot niveau {skill.level + 1}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
