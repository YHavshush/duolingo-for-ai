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
    await page.mouse.click(195, 60);
    await dialog.waitFor({ state: "detached", timeout: 3000 });
    expect(await focused()).toBe(true);
    expect(p.problems).toEqual([]);
  } finally {
    await p.close();
  }
}, 60_000);
