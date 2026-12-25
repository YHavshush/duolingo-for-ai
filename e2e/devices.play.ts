import { expect, test } from "vitest";
import type { Page } from "playwright";
import { BASE, OUT, PASSWORD, Player, signUp, start } from "./player";

/** Two devices on one account: today's minutes add up, the found bonus endings come together. */
test.concurrent("two devices on one account", async () => {
  const phone = await Player.open({ name: "twee-apparaten-telefoon", width: 390, height: 844 });
  const laptop = await Player.open({ name: "twee-apparaten-laptop", width: 1440, height: 900 });
  const email = `apparaten-${Date.now()}@example.test`;
  const onDevice = (page: Page) =>
    page.evaluate(() => {
      const device = JSON.parse(localStorage.getItem("progress:v2")!);
      const found = JSON.parse(localStorage.getItem("scenes:v1") ?? '{"taart":[]}');
      return { seconds: device.today?.seconds, stored: device.today?.stored, found: [...found.taart].sort() };
    });
  /** As if this device practised until the day holds `seconds`, and found one more ending; then opened again. */
  const practise = async (page: Page, seconds: number, ending: string) => {
    await page.evaluate(
      ({ seconds, ending }) => {
        const device = JSON.parse(localStorage.getItem("progress:v2")!);
        const now = new Date();
        const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
        localStorage.setItem("progress:v2", JSON.stringify({ ...device, today: { ...device.today, day, seconds, goalShown: false } }));
        const found = JSON.parse(localStorage.getItem("scenes:v1") ?? '{"taart":[],"maandag":[]}');
        localStorage.setItem("scenes:v1", JSON.stringify({ ...found, taart: [...found.taart, ending] }));
      },
      { seconds, ending },
    );
    await page.reload();
    await expect.poll(() => onDevice(page).then((d) => d.stored)).toBe(seconds);
  };
  /** The path says the same minutes on every device, without "op dit apparaat". */
  const shows = async (p: Player, minutes: number, found: number, name: string) => {
    await p.page.getByText(`${minutes}/5 min`).waitFor();
    await p.page.getByText(`${found} van 8 eindes gevonden`).waitFor();
    expect(await p.page.getByText("op dit apparaat").count()).toBe(0);
    await p.look(name);
  };
  const logIn = async (p: Player) => {
    await p.page.goto(`${BASE}/inloggen`);
    await p.page.locator("input[name=email]:visible").fill(email);
    await p.page.locator("input[name=password]:visible").fill(PASSWORD);
    await p.button("Inloggen").click();
    await p.page.getByRole("link", { name: /nu aan de beurt/ }).waitFor();
  };
  try {
    await start(phone, "kantoor");
    await phone.level("0.1", "kantoor", false);
    await phone.takeCard("0.1");
    await phone.button("Overslaan").click();
    await signUp(phone, email);
    await phone.page.goto(`${BASE}/`);
    await phone.page.getByRole("link", { name: /nu aan de beurt/ }).waitFor();
    await practise(phone.page, 120, "goed");
    await shows(phone, 2, 1, "telefoon-2-minuten");

    await logIn(laptop);
    await expect.poll(() => onDevice(laptop.page)).toEqual({ seconds: 120, stored: 120, found: ["goed"] });
    await practise(laptop.page, 240, "nies");
    await shows(laptop, 4, 2, "laptop-4-minuten");

    // Opened again, or signed out and in again: nothing counts twice.
    await laptop.page.reload();
    await shows(laptop, 4, 2, "laptop-ververst");
    await phone.page.reload();
    await expect.poll(() => onDevice(phone.page)).toEqual({ seconds: 240, stored: 240, found: ["goed", "nies"] });
    await shows(phone, 4, 2, "telefoon-samen");
    await phone.page.goto(`${BASE}/instellingen`);
    await phone.button("Uitloggen").click();
    await phone.button("Begin").waitFor();
    await logIn(phone);
    await expect.poll(() => onDevice(phone.page)).toEqual({ seconds: 240, stored: 240, found: ["goed", "nies"] });
  } catch (error) {
    await phone.look("STUCK").catch(() => {});
    await laptop.look("STUCK").catch(() => {});
    throw error;
  } finally {
    await phone.close();
    await laptop.close();
  }
  expect([...phone.problems, ...laptop.problems], `see ${OUT}`).toEqual([]);
});
