import { expect, test } from "vitest";
import { BASE, Player } from "./player";

/** A sheet closes beside it, and the keyboard stays where it was. */
test.concurrent("sheets", async () => {
  const p = await Player.open({ name: "sheets-390-licht", width: 390, height: 844 });
  const { page } = p;
  try {
    await page.goto(`${BASE}/instellingen`);
    const row = page.getByRole("button", { name: /^Dagdoel/ });
    const dialog = page.locator("dialog[open]");
    const focused = () => row.evaluate((el) => document.activeElement === el);

    await row.focus();
    await page.keyboard.press("Enter");
    await dialog.waitFor();
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    expect(await focused()).toBe(true);

    await page.keyboard.press("Enter");
    await dialog.waitFor();
    // Inside the sheet, but on no button: it stays.
    await dialog.getByRole("heading").click();
    expect(await dialog.count()).toBe(1);
    // A person takes a moment; a tap right after opening counts as half of a double tap.
    await page.waitForTimeout(400);
    await page.mouse.click(195, 60);
    await dialog.waitFor({ state: "detached", timeout: 3000 });
    expect(await focused()).toBe(true);

    // A double tap opens the sheet and leaves it open.
    await row.dblclick();
    await page.waitForTimeout(300);
    expect(await dialog.count()).toBe(1);

    // A double tap on an answer does not press the switch under it.
    const switches = () => page.locator("[aria-pressed], [aria-checked]").evaluateAll((all) => all.map((el) => el.outerHTML.match(/aria-(pressed|checked)="[^"]*"/)![0]).join());
    await dialog.getByRole("button", { name: "Annuleren" }).click();
    await page.waitForTimeout(500);
    const before = await switches();
    for (const answer of ["5 minuten", "10 minuten", "15 minuten"]) {
      await row.click();
      await page.waitForTimeout(400);
      const box = (await dialog.getByRole("button", { name: answer, exact: true }).boundingBox())!;
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
      await page.mouse.click(x, y);
      await page.waitForTimeout(120);
      await page.mouse.down({ clickCount: 2 });
      await page.mouse.up({ clickCount: 2 });
      await page.waitForTimeout(500);
      expect(await dialog.count(), answer).toBe(0);
      expect(await switches(), answer).toBe(before);
    }
    expect(p.problems).toEqual([]);
  } finally {
    await p.close();
  }
}, 60_000);

/** The browser's back button in the start questions, and feedback without a connection. */
test.concurrent.each(["Akkoord", "Liever niet"])("start questions and no connection, %s", async (ai) => {
  const p = await Player.open({ name: `start-390-licht-${ai === "Akkoord" ? "ai" : "simpel"}`, width: 390, height: 844 });
  const { page } = p;
  const question = (name: string) => page.getByRole("heading", { name }).waitFor();
  try {
    const startViews = () => p.events.filter((e) => e.event === "start_viewed").map((e) => e.props);
    // Opened on the first question in a new tab, "Terug" still leads to the landing page.
    const tab = await p.context.newPage();
    // In place of the blank page a driven tab starts with, so there is no history to go back to.
    await tab.evaluate((url) => location.replace(url), `${BASE}/?start`);
    await tab.getByRole("button", { name: "Terug", exact: true }).click();
    await tab.getByRole("link", { name: "Begin gratis" }).first().waitFor();
    expect(tab.url()).toBe(`${BASE}/`);
    await tab.close();
    await page.goto(`${BASE}/kort`);
    await p.landing().waitFor();

    // A new visitor gets the landing page on "/" itself, which does not count as a start screen.
    const before = startViews().length;
    await page.goto(`${BASE}/?via=whatsapp`);
    await p.landing().waitFor();
    expect(await p.sawLanding()).toBe(true);
    expect(page.url()).toBe(`${BASE}/?via=whatsapp`);
    // The landing page tells a new visitor that use is measured (the notice renders after hydration, so this waits).
    await page.getByRole("button", { name: "Wat precies?" }).waitFor();
    expect(startViews()).toHaveLength(before);
    await p.landing().click();
    await question("Wat past bij jou?");
    await expect.poll(() => startViews().at(-1)).toEqual({ intro: false, via: "whatsapp" });
    await p.button("Terug").click();
    await p.landing().waitFor();
    await p.landing().click();
    await question("Wat past bij jou?");
    await page.locator("button.opt").first().click();
    await question("Waar wil je AI voor gebruiken?");
    await page.locator("button.opt").first().click();
    await question("Hoeveel tijd wil je per dag oefenen?");
    await p.look("question-3");
    await page.goBack();
    await question("Waar wil je AI voor gebruiken?");
    await p.button("Terug").click();
    await question("Wat past bij jou?");
    await page.goBack();
    await p.landing().waitFor();
    await p.landing().click();
    for (let i = 0; i < 3; i++) {
      await page.waitForTimeout(400);
      await page.locator("button.opt").first().click();
    }
    await p.button("Start je eerste level").click();
    // The questions are out of the history: one step back from the lesson is the path.
    await p.button("Start").waitFor();
    await page.goBack();
    await page.getByRole("link", { name: /nu aan de beurt/ }).waitFor();
    // A guest with progress on the device gets the path on "/", without a blink of the landing page.
    await page.goto(BASE);
    await page.getByRole("link", { name: /nu aan de beurt/ }).waitFor();
    expect(await p.sawLanding()).toBe(false);
    await page.getByRole("link", { name: /nu aan de beurt/ }).click();
    await p.level("0.1", "kantoor", false);
    await p.takeCard("0.1");
    await page.locator("textarea:visible").fill("ik doe de administratie. vertel wie je bent");
    await p.look("your-turn");
    await p.setOffline(true);
    await p.button("Check mijn prompt").click();
    await p.button(ai).click();
    // Whoever said no to AI gets the simple tips at once.
    if (ai === "Akkoord") {
      await p.button("Geef me simpele tips").waitFor();
      await p.look("no-connection");
      await p.button("Geef me simpele tips").click();
    }
    await page.getByText("Je taak:").waitFor();
    await page.getByText("zie ik nog niet").first().waitFor();
    await p.look("simple-tips");
    await p.button("Pas je prompt aan").click();
    expect(await page.locator("textarea:visible").evaluate((el) => document.activeElement === el)).toBe(true);
    await p.look("adjust");
    expect(p.problems.filter((x) => !x.includes("ERR_INTERNET_DISCONNECTED"))).toEqual([]);
  } catch (error) {
    await p.look("STUCK").catch(() => {});
    throw error;
  } finally {
    await p.close();
  }
}, 90_000);
