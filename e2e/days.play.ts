import { expect, test } from "vitest";
import { ROUND_IDS } from "@/lib/scene/rounds";
import { BASE, OUT, Player, signUp, start } from "./player";

/** What happens around the levels: leaving halfway, the next day, a missed day, no internet, the bonus levels. */
test.concurrent("the days after the first", async () => {
  const p = await Player.open({ name: "dagen-360-beweging", width: 360, height: 600, motion: true });
  const { page } = p;
  const day = 86_400_000;
  const begin = Date.now();
  const streak = () => page.locator(".pill:visible").first().innerText();
  const nextLevel = () => page.getByRole("link", { name: /nu aan de beurt/ });
  /** Plays the level that is next on the path and comes back to the path. */
  const play = async (id: string) => {
    await nextLevel().click();
    await p.level(id, "kantoor", "last");
    await p.takeCard(id);
    await p.button("Overslaan").click();
    await nextLevel().waitFor();
  };
  try {
    await page.clock.install({ time: begin });
    await start(p, "kantoor");
    await p.level("0.1", "kantoor", "last");
    await p.takeCard("0.1");
    await p.button("Overslaan").click();
    await signUp(p, `dagen-${begin}@example.test`);

    // Halfway: a reload and the back button never leave an empty or broken screen.
    await p.button("Start").click();
    await p.button("Verder").click();
    await page.reload();
    await p.button("Start").waitFor();
    await p.look("reload-halfway");
    await page.goBack();
    await nextLevel().waitFor();
    expect(await nextLevel().getAttribute("href")).toBe("/les/0.2");

    // Closing a level asks nothing and loses nothing that was finished.
    await page.goto(`${BASE}/`);
    await nextLevel().waitFor();
    expect(await p.sawLanding()).toBe(false);
    expect(await streak()).toContain("1");

    await page.clock.setSystemTime(begin + day);
    await page.goto(`${BASE}/`);
    await nextLevel().waitFor();
    await p.look("day-2");
    // The question missed yesterday comes back, with two others from that level.
    const repeat = page.getByRole("link", { name: /Even opfrissen: 3 vragen/ });
    const answered = p.events.filter((e) => e.event === "question_answered").length;
    await repeat.click();
    await p.review(["0.1-p4", "0.1-p1", "0.1-p2"], "kantoor", "last");
    await p.link("Naar het pad").click();
    await nextLevel().waitFor();
    expect(await repeat.count(), "nothing left to repeat today").toBe(0);
    expect(await streak()).toContain("2");
    await page.getByText("70 XP", { exact: true }).waitFor();
    expect(await nextLevel().getAttribute("href")).toBe("/les/0.2");
    expect(p.events.filter((e) => e.event === "question_answered").length).toBe(answered);
    expect(p.events.at(-1)).toEqual({ event: "review_finished", props: { questions: 3, missed: 1 } });
    // Back in the browser: the finished review does not come back.
    await page.goBack();
    await page.getByRole("heading", { name: "Vandaag niets te herhalen" }).waitFor();
    await p.look("herhaling-empty");
    await page.goto(`${BASE}/les/0.2`);
    await p.level("0.2", "kantoor", false);
    await p.look("day-2-result");
    await page.goto(`${BASE}/`);
    await nextLevel().waitFor();
    expect(await streak()).toContain("2");

    // A level finished without internet is kept, and saved as soon as there is internet.
    await nextLevel().click();
    await p.button("Start").waitFor();
    await p.setOffline(true);
    await p.level("0.3", "kantoor", false);
    await p.look("offline-result");
    await p.setOffline(false);
    await page.goto(`${BASE}/`);
    await nextLevel().waitFor();
    expect(await nextLevel().getAttribute("href")).toBe("/les/0.4");

    // Four days later the streak starts again, without blame.
    await page.clock.setSystemTime(begin + 5 * day);
    await page.goto(`${BASE}/`);
    await nextLevel().waitFor();
    await p.look("after-missed-days");
    await repeat.click();
    await p.review(["0.1-p2", "0.1-p1", "0.1-p3"], "kantoor", false);
    await p.link("Naar het pad").click();
    await nextLevel().waitFor();
    // Questions from two levels: the material of 1.10 opens once, also when 1.10 comes back after 1.9.
    const mixed = ["1.10-p1", "1.9-p1", "1.10-p3"];
    await page.evaluate((ids) => {
      const device = JSON.parse(localStorage.getItem("progress:v2")!);
      localStorage.setItem("progress:v2", JSON.stringify({ ...device, review: ids.map((id) => ({ id, due: "2026-01-01" })) }));
    }, mixed);
    await page.goto(`${BASE}/herhaling`);
    expect(await p.review(mixed, "kantoor", true), "material of 1.10 opens once").toBe(1);
    await p.link("Naar het pad").click();
    await nextLevel().waitFor();
    await play("0.4");
    await p.look("path-after-restart");
    expect(await streak()).toContain("1");

    for (const round of ["taart", "maandag"]) {
      const card = page.locator(`a[href="/bonus/${round}"]:visible`);
      const scene = page.getByRole("img", { name: "Kantoor met een blauwe robot" });
      /** From wherever the button was, the robot comes into view at the top. */
      const sceneOnTop = () => expect.poll(async () => Math.abs((await scene.boundingBox())!.y), { timeout: 2500, message: `${round}: scene at the top` }).toBeLessThan(20);
      await page.goto(`${BASE}/`);
      await card.click();
      await page.getByRole("heading", { name: "Zo gezegd, zo gedaan" }).waitFor();
      await expect.poll(() => page.evaluate(() => scrollY), { message: `${round} opens at the top` }).toBe(0);
      const first = await page.locator("textarea:visible").inputValue();
      await p.look(`bonus-${round}-open`);
      const send = page.locator("main button.btn:visible").last();
      await send.click();
      await sceneOnTop();
      for (let i = 0; i < 6; i++) {
        await page.waitForTimeout(500);
        await p.look(`bonus-${round}-plays${i}`);
      }
      await page.getByText("Vul je opdracht aan").waitFor({ timeout: 60_000 });
      await p.look(`bonus-${round}-mistakes`);
      // Every fact added: the robot has nothing left to guess.
      for (;;) {
        const fact = page.locator("button.opt-small:enabled:visible", { hasText: "+" }).first();
        if (!(await fact.count())) break;
        await fact.click();
      }
      await p.look(`bonus-${round}-complete`);
      await page.locator("textarea:visible").evaluate((el) => el.scrollIntoView({ block: "start" }));
      await page.locator("main button.btn:not(.btn-sec):visible").last().click();
      await sceneOnTop();
      await page.getByText("Hiermee hoefde de robot niets te gokken.").waitFor({ timeout: 60_000 });
      await p.look(`bonus-${round}-win`);
      // Leaving and coming back starts over, at the top.
      await page.getByRole("link", { name: "Terug naar het pad" }).first().click();
      // Back at the bonus cards, not at the current level.
      await expect.poll(() => card.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return box.top >= 0 && box.bottom <= innerHeight;
      }), { message: `${round} comes back at its card` }).toBe(true);
      await card.click();
      await p.button("Geef de opdracht").waitFor();
      expect(await page.locator("textarea:visible").inputValue()).toBe(first);
      await expect.poll(() => page.evaluate(() => scrollY), { message: `${round} opens again at the top` }).toBe(0);
      await p.look(`bonus-${round}-again`);
    }

    await page.goto(`${BASE}/les/9.9`);
    await p.look("unknown-level");
    await page.goto(`${BASE}/bestaat-niet`);
    await p.look("unknown-page");
  } catch (error) {
    await p.look("STUCK").catch(() => {});
    throw error;
  } finally {
    await p.close();
  }
  const bonus = p.events.filter((e) => e.event === "bonus_played" && e.props.mistakes === 0).map((e) => e.props.round);
  expect(new Set(bonus)).toEqual(new Set(ROUND_IDS));
  expect(p.problems.filter((x) => !/status of 404|ERR_INTERNET_DISCONNECTED/.test(x)), `see ${OUT}/${p.setup.name}`).toEqual([]);
});
