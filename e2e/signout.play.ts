import { expect, test } from "vitest";
import { BASE, OUT, PASSWORD, Player, signUp, start } from "./player";

/** Each failed read is tried a few times before the app gives up. */
const SLOW = { timeout: 40_000 };

/** Signing out empties the device, so it warns first when the last lesson is not in the account yet. */
test.concurrent("signing out while saving fails", async () => {
  const p = await Player.open({ name: "uitloggen-360-licht", width: 360, height: 740 });
  const { page } = p;
  const email = `uitloggen-${Date.now()}@example.test`;
  const nextLevel = () => page.getByRole("link", { name: /nu aan de beurt/ });
  try {
    await start(p, "kantoor");
    await p.level("0.1", "kantoor", false);
    await page.locator("main button.btn:visible").last().click();
    await p.button("Overslaan").click();
    await signUp(p, email);
    await p.button("Start").waitFor();
    await p.context.route("**/rest/v1/**", (route) => route.fulfill({ status: 503, body: "{}" }));
    await p.level("0.2", "kantoor", false);
    await page.goto(`${BASE}/account`);
    await page.getByRole("tab", { name: "instellingen" }).click();
    await p.button("Uitloggen").click();
    await page.getByText("Je laatste voortgang is nog niet opgeslagen").waitFor(SLOW);
    await expect.poll(() => page.getByText("Je laatste voortgang is nog niet opgeslagen").evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight)).toBe(true);
    await p.look("sign-out-unsaved");
    await p.button("Toch uitloggen").waitFor();
    // Coming back later, the first tap warns again.
    await p.link("Terug naar het pad").click();
    await nextLevel().waitFor();
    await page.getByRole("link", { name: "Account", exact: true }).click();
    await page.getByRole("tab", { name: "instellingen" }).click();
    await p.button("Uitloggen").waitFor();

    // Saving works again: signing out keeps everything.
    await p.context.unroute("**/rest/v1/**");
    await page.reload();
    await page.getByRole("tab", { name: "instellingen" }).click();
    await p.button("Uitloggen").click();
    await p.button("Begin").waitFor();
    await page.goto(`${BASE}/inloggen`);
    await page.locator("input[name=email]:visible").fill(email);
    await page.locator("input[name=password]:visible").fill(PASSWORD);
    // On a slow connection the path must not look as if everything is lost.
    await p.context.route("**/rest/v1/progress**", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await route.continue();
    });
    await p.button("Inloggen").click();
    await page.getByText("Je voortgang ophalen").waitFor();
    await p.look("login-reading");
    await nextLevel().waitFor();
    expect(await nextLevel().getAttribute("href")).toBe("/les/0.3");
    await p.context.unroute("**/rest/v1/progress**");

    // The account cannot be read after logging in: say so, and recover without a reload.
    await page.goto(`${BASE}/account`);
    await page.getByRole("tab", { name: "instellingen" }).click();
    await p.button("Uitloggen").click();
    await p.button("Begin").waitFor();
    // No answer at all, as on a train: the app must give up by itself.
    await p.context.route("**/rest/v1/**", () => {});
    await page.goto(`${BASE}/inloggen`);
    await page.locator("input[name=email]:visible").fill(email);
    await page.locator("input[name=password]:visible").fill(PASSWORD);
    await p.button("Inloggen").click();
    await page.getByText("Je voortgang ophalen lukt nu niet").waitFor(SLOW);
    await p.look("login-read-failed");
    await p.context.unroute("**/rest/v1/**");
    await page.getByRole("link", { name: "Account", exact: true }).click();
    await page.getByRole("tab", { name: "instellingen" }).click();
    await page.getByRole("button", { name: "10 min" }).click();
    await p.link("Terug naar het pad").click();
    await page.locator('a[href="/les/0.3"]:visible').first().waitFor();

    // Whoever signs out anyway starts clean, also when the login server is out of reach.
    await p.context.route("**/auth/v1/logout**", (route) => route.abort());
    await p.context.route("**/rest/v1/**", (route) => route.fulfill({ status: 503, body: "{}" }));
    await page.goto(`${BASE}/account`);
    await page.getByRole("tab", { name: "instellingen" }).click();
    await p.button("Uitloggen").click();
    await p.button("Toch uitloggen").click(SLOW);
    await p.button("Begin").waitFor(SLOW);
  } catch (error) {
    await p.look("STUCK").catch(() => {});
    throw error;
  } finally {
    await p.close();
  }
  expect(p.problems.filter((x) => !/status of 503|HTTP 503|Saving progress failed|ERR_FAILED/.test(x)), `see ${OUT}/${p.setup.name}`).toEqual([]);
});
