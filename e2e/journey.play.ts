import { expect, test } from "vitest";
import { levels } from "@/content/levels";
import type { Persona } from "@/content/types";
import { BASE, OUT, PASSWORD, Player, signUp, start, type Setup } from "./player";

/**
 * A new learner from the first screen to the last level, by the buttons on the screen:
 * three start questions, level 0.1 as a guest, account, every level, log out, log in elsewhere.
 */
const journeys: { setup: Setup; persona: Persona; wrongFirst: boolean; measure: boolean }[] = [
  { setup: { name: "kantoor-goed-390-licht", width: 390, height: 844 }, persona: "kantoor", wrongFirst: false, measure: true },
  { setup: { name: "kantoor-fout-360-licht", width: 360, height: 740 }, persona: "kantoor", wrongFirst: true, measure: true },
  { setup: { name: "student-fout-390-donker", width: 390, height: 844, dark: true }, persona: "student", wrongFirst: true, measure: false },
];

for (const { setup, persona, wrongFirst, measure } of journeys) {
  test.concurrent(setup.name, async () => {
    const p = await Player.open(setup);
    const { page } = p;
    const email = `${setup.name}-${Date.now()}@example.test`;
    try {
      await start(p, persona, measure);

      for (const [i, level] of levels.entries()) {
        await p.level(level.id, persona, wrongFirst);
        await p.takeCard(level.id);
        if (level.appQuestion) await appQuestion(p);
        await yourTurn(p, level.id, i);
        if (i === 0) await signUp(p, email);
        if (i === levels.length - 1) break;
        // Back on the path, the next level is the one to tap.
        const next = levels[i + 1];
        if (i > 0) {
          const node = page.getByRole("link", { name: /nu aan de beurt/ });
          await node.waitFor();
          await p.look(`path-before-${next.id}`);
          expect(await node.getAttribute("href")).toBe(`/les/${next.id}`);
          await node.click();
        }
      }
      await page.getByText("Je hebt alles gehaald").first().waitFor();
      await p.look("path-all-done");
      const xp = await page.locator(".pill:visible", { hasText: "XP" }).innerText();

      await page.goto(`${BASE}/account`);
      await page.getByRole("link", { name: /Mijn kaarten/ }).click();
      await page.getByRole("heading", { name: "Mijn kaarten" }).waitFor();
      await page.locator("p:visible", { hasText: "20 van 20 verzameld" }).waitFor();
      await p.look("cards");
      await page.getByRole("button", { name: /Level 1.3/ }).click();
      await p.look("cards-open");
      await p.button("Sluiten").click();
      await p.link("Terug naar je account").click();
      await page.getByText("van 22 levels").waitFor();
      await p.look("account");
      await p.link("Instellingen").click();
      await page.getByText(`Ingelogd als ${email}`).waitFor();
      await p.look("settings");
      for (const [row, answer] of [["Voorbeelden", "Ik studeer"], ["Dagdoel", "5 minuten"], ["Thema", "Licht"]]) {
        await page.getByRole("button", { name: row }).click();
        await p.look(`settings-${row}`);
        await page.locator("dialog[open]").getByRole("button", { name: answer, exact: true }).click();
      }
      await page.getByRole("button", { name: "Voorbeelden Studie" }).waitFor();
      await page.getByRole("button", { name: "Dagdoel 5 minuten" }).waitFor();
      await page.getByRole("button", { name: "Thema Licht" }).waitFor();
      await page.evaluate(() => localStorage.setItem("scenes:v1", '{"taart":["goed"],"maandag":[]}'));
      await p.button("Uitloggen").click();
      await p.landing().waitFor();
      await p.look("after-sign-out");

      // The next person on this phone sees nothing of the first.
      const left = await page.evaluate(() => JSON.stringify({ ...localStorage }));
      expect(left).not.toMatch(/scenes:v1|assistant:v1|"0\.1"/);

      // "Liever niet" holds for this device, also after signing out.
      if (!measure) expect(p.events.map((e) => e.event)).toEqual(["day_active", "start_viewed"]);

      // Another device: nothing stored, only the account.
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      await p.link("Inloggen").click();
      await page.getByLabel("E-mailadres").fill(email);
      await page.locator("input[name=password]:visible").fill("fout-wachtwoord");
      await p.button("Inloggen").click();
      await page.getByText("E-mailadres of wachtwoord klopt niet.").waitFor();
      await p.look("login-wrong");
      await page.locator("input[name=password]:visible").fill(PASSWORD);
      await p.button("Inloggen").click();
      await page.getByText("Je hebt alles gehaald").first().waitFor();
      await p.look("login-elsewhere");
      expect(await page.locator(".pill:visible", { hasText: "XP" }).innerText()).toBe(xp);

      // Remove the account; it must be gone.
      await page.getByRole("link", { name: "Account", exact: true }).click();
      await p.link("Instellingen").click();
      await p.button("Account verwijderen").click();
      await p.look("delete-ask");
      await p.button("Ja, verwijder alles").click();
      // Not the landing page: the welcome screen says that the account is gone.
      await p.button("Begin").waitFor();
      await page.getByText("Je account is verwijderd.").waitFor();
      expect(await p.landing().count()).toBe(0);
      await p.look("account-deleted");
      await page.goto(`${BASE}/inloggen`);
      await page.getByLabel("E-mailadres").fill(email);
      await page.locator("input[name=password]:visible").fill(PASSWORD);
      await p.button("Inloggen").click();
      await page.getByText("E-mailadres of wachtwoord klopt niet.").waitFor();
    } catch (error) {
      await p.look("STUCK").catch(() => {});
      throw error;
    } finally {
      await p.close();
    }
    const seen = (event: string) => p.events.filter((e) => e.event === event);
    if (measure) {
      expect(seen("lesson_finished").map((e) => e.props.level)).toEqual(levels.map((l) => l.id));
      expect(seen("lesson_finished").map((e) => e.props.signed_in)).toEqual(levels.map((_, i) => i > 0));
      expect([seen("signup_done").length, seen("login_done").length, seen("login_failed").length]).toEqual([1, 1, 2]);
    }
    // Two refused log-ins, and the log-out of an account that is already gone.
    expect(p.problems.filter((x) => /status of 40[03]/.test(x)).length).toBeLessThanOrEqual(3);
    expect(p.problems.filter((x) => !/status of 40[03]/.test(x)), `see ${OUT}/${setup.name}`).toEqual([]);
  });
}

async function appQuestion(p: Player) {
  const options = p.page.locator("button.opt:visible");
  await p.look("app-question");
  await options.nth(2).click();
  await p.look("app-question-2");
  await options.filter({ hasText: "Privé" }).click();
  const next = p.page.locator("main button.btn:visible").last();
  if ((await next.count()) && !(await p.page.locator("textarea:visible").count())) await next.click();
}

/** Every level offers "Jouw beurt"; every fourth is written and checked, the rest are skipped. */
async function yourTurn(p: Player, id: string, i: number) {
  const { page } = p;
  await page.locator("textarea:visible").waitFor();
  await p.look(`${id}-yourturn`);
  if (i % 4 !== 0) return p.button("Overslaan").click();
  const field = page.locator("textarea:visible");
  const check = p.button("Check mijn prompt");
  // An incomplete prompt: "Pas je prompt aan" is the main button, and the tips stay while the text changes.
  await field.fill("Vat samen.");
  await check.click();
  if (await page.locator("dialog[open]").count()) {
    await p.look("consent");
    await page.locator("dialog[open]").getByRole("button", { name: "Liever niet" }).click();
  }
  const adjust = p.button("Pas je prompt aan");
  await adjust.waitFor({ timeout: 30_000 });
  const classes = (await adjust.getAttribute("class")) ?? "";
  expect(classes.split(" ")).toContain("btn");
  expect(classes.split(" ")).not.toContain("btn-sec");
  await field.fill("Vat samen.\nZet er 3 punten bij, voor mijn team.");
  const older = page.getByRole("status").filter({ hasText: "vorige versie" });
  await older.waitFor();
  await page.locator("section.card:visible").first().waitFor();
  await check.click();
  // Gone once the new feedback is in: while checking, the old card still says so.
  for (let n = 0; n < 300 && (await page.getByText("vorige versie").count()); n++) await page.waitForTimeout(100);
  expect(await page.getByText("vorige versie").count()).toBe(0);

  await field.fill("Vat deze berichten samen in 3 punten voor mijn team, met wie wat moet doen.");
  await check.click();
  await p.button("Verder").waitFor({ timeout: 30_000 });
  await p.look(`${id}-yourturn-feedback`);
  await p.closeup(`feedback-${id}`, page.locator("section.card:visible").first());
  await p.button("Verder").click();
}
