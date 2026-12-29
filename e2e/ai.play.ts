import { expect, test } from "vitest";
import { OUT, Player, start } from "./player";

/**
 * The feedback card with answers from the real AI, to look at. Only with COACH_URL: a preview
 * that has the AI key, with its share link. The rest of the app runs on this machine.
 */
const COACH = process.env.COACH_URL;

const prompts = {
  "zonder-hoofdletters": "leg in 3 zinnen uit wat ai is voor iemand die er nog nooit gebruikt van heeft gemaakt",
  "lezer-voorop": "Voor een nieuwe collega op kantoor: leg uit wat jij bent, in 3 korte zinnen.",
  "zonder-lezer": "Kun je mij in drie zinnen uitleggen wat een AI-assistent is?",
  "andere-taak": "Schrijf een gedicht over mijn kat voor mijn moeder.",
  "losse-woorden": "ai uitleg",
};

test.skipIf(!COACH)("feedback from the real AI", async () => {
  const p = await Player.open({ name: "ai-360-licht", width: 360, height: 740 });
  const { page } = p;
  const { origin } = new URL(COACH!);
  try {
    await p.context.request.get(COACH!);
    await p.context.route("**/api/coach", async (route) => {
      const response = await p.context.request.post(`${origin}/api/coach`, { data: route.request().postDataJSON() });
      const feedback = await response.json();
      // Without this the simple checker of the app itself has answered.
      if (!feedback.canAnswer) p.problem("no answer from the AI");
      await route.fulfill({ json: feedback });
    });
    await start(p, "kantoor");
    await p.level("0.1", "kantoor", false);
    await p.takeCard("0.1");
    for (const [name, prompt] of Object.entries(prompts)) {
      await page.locator("textarea:visible").fill(prompt);
      // The older card stays on the screen until the new answer is there.
      const answered = page.waitForResponse((r) => r.url().endsWith("/api/coach"), { timeout: 30_000 });
      await p.button("Check mijn prompt").click();
      const consent = page.locator("dialog[open]");
      if (await consent.count()) await consent.locator("button.btn").first().click();
      await answered;
      await p.button("Even kijken…").waitFor({ state: "hidden" });
      const card = page.locator("section.card:visible").first();
      await card.waitFor({ timeout: 30_000 });
      await p.look(`ai-${name}`);
      await p.closeup(`ai-${name}`, card);
      const task = await card.locator("li.part-taak").allInnerTexts();
      if (task.some((t) => /“\S+”/.test(t))) p.problem(`${name}: the task is one loose word: ${task}`);
      const heading = await card.getByRole("heading").innerText();
      if (/sterk/i.test(heading) && (await card.getByText("nog niet in je prompt").count())) p.problem(`${name}: called strong while a part is missing`);
      if (await card.getByText("Hele zinnen:").count()) p.problem(`${name}: whole sentences are listed as a part`);
    }
  } finally {
    await p.close();
  }
  expect(p.problems, `see ${OUT}/${p.setup.name}`).toEqual([]);
});
