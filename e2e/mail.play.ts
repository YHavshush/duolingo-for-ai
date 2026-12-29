import { execFileSync } from "node:child_process";
import { expect, test } from "vitest";
import { reminderMail, type Reminder } from "../supabase/functions/daily-reminder/mail";
import { BASE, OUT, PASSWORD, Player, signUp, start } from "./player";

const MAIL = "http://localhost:8025";

/** One row from the test database, as JSON. */
function row<T>(query: string): T | null {
  const sql = `select row_to_json(r) from (${query}) r`;
  const psql = 'PGPASSWORD=$POSTGRES_PASSWORD psql -h 127.0.0.1 -U supabase_admin -d postgres -At -c "$0"';
  const out = execFileSync("docker", ["exec", "luktie-db", "sh", "-c", psql, sql], { encoding: "utf8" }).trim();
  return out ? (JSON.parse(out) as T) : null;
}

/** The daily reminder and "Wachtwoord vergeten?", with the links from the mails opened on another device. */
test.concurrent("the mails", async () => {
  const p = await Player.open({ name: "mail-390-licht", width: 390, height: 844 });
  const { page } = p;
  const email = `mail-${Date.now()}@example.test`;
  const other = await (await p.browser.newContext({ viewport: { width: 390, height: 844 }, locale: "nl-NL" })).newPage();
  other.setDefaultTimeout(10_000);
  const settings = async () => {
    await page.goto(`${BASE}/instellingen`);
    await page.getByRole("button", { name: "Herinnering" }).click();
    return page.getByRole("switch", { name: /Dagelijkse herinnering/ });
  };
  try {
    await start(p, "kantoor");
    await p.level("0.1", "kantoor", false);
    await p.takeCard("0.1");
    await p.button("Overslaan").click();
    await signUp(p, email);
    await p.level("0.2", "kantoor", false);

    // Asked after a level, and kept in the account.
    await page.getByText("Zal ik je elke dag rond").waitFor();
    await p.look("reminder-offer");
    await p.button("Ja, graag").click();
    await page.getByText("Doe ik!").waitFor();
    await p.look("reminder-yes");
    const toggle = await settings();
    expect(await toggle.getAttribute("aria-checked")).toBe("true");
    await page.getByLabel("Hoe laat?").selectOption("21:00");
    await p.look("reminder-settings");
    await expect.poll(() => row<{ at_hour: number }>(`select at_hour from public.reminders r join auth.users u on u.id = r.user_id where u.email = '${email}'`)?.at_hour).toBe(21);

    // Not on a day with a lesson; the day after, at the chosen hour, one mail with a streak.
    const claim = (days: number) =>
      row<Reminder>(
        `select * from public.claim_reminders((((now() at time zone 'Europe/Amsterdam')::date + ${days}) + time '21:05') at time zone 'Europe/Amsterdam') where email = '${email}'`,
      );
    expect(claim(0)).toBeNull();
    const due = claim(1);
    expect(due?.streak).toBe(1);
    expect(claim(1)).toBeNull();
    const mail = reminderMail(due!);
    await other.setContent(mail.html);
    await other.screenshot({ path: `${OUT}/${p.setup.name}/reminder-mail.jpg`, type: "jpeg" });

    // Opening the stop link changes nothing; the button does.
    const enabled = () => row<{ enabled: boolean }>(`select enabled from public.reminders where stop_token = '${due!.stop_token}'`)?.enabled;
    await other.goto(/href="([^"]*\/herinnering\?stop=[^"]*)"/.exec(mail.html)![1].replace(/^https:\/\/[^/]+/, BASE));
    await other.getByRole("button", { name: "Stop de herinneringen" }).waitFor();
    await other.screenshot({ path: `${OUT}/${p.setup.name}/stop-ask.jpg`, type: "jpeg" });
    expect(enabled()).toBe(true);
    await other.getByRole("button", { name: "Stop de herinneringen" }).click();
    await other.getByText("je krijgt geen herinneringen meer").waitFor();
    expect(enabled()).toBe(false);
    expect(await (await settings()).getAttribute("aria-checked")).toBe("false");

    await p.button("Klaar").click();
    await page.getByRole("button", { name: "Herinnering Uit" }).waitFor();

    // A forgotten password, with the mail opened on another device.
    await p.button("Uitloggen").click();
    await p.button("Begin").waitFor();
    await page.goto(`${BASE}/inloggen`);
    await p.link("Wachtwoord vergeten?").click();
    await page.getByRole("heading", { name: "Wachtwoord vergeten?" }).waitFor();
    await page.locator("input[name=email]:visible").fill(email);
    await p.look("password-forgotten");
    await p.button("Stuur mij een link").click();
    await page.getByText("Check je mail").waitFor();
    await p.look("password-mail-sent");
    const found = (await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`)).json()) as { messages: { ID: string }[] };
    expect(found.messages).toHaveLength(1);
    const { HTML } = (await (await fetch(`${MAIL}/api/v1/message/${found.messages[0].ID}`)).json()) as { HTML: string };
    await other.setContent(HTML);
    await other.screenshot({ path: `${OUT}/${p.setup.name}/password-mail.jpg`, type: "jpeg" });
    const link = /href="([^"]*token_hash[^"]*)"/.exec(HTML)![1].replaceAll("&amp;", "&");
    await other.goto(link);
    // One button first: opening the link does not use it up, so a second opening still works.
    const open = other.getByRole("button", { name: "Kies een nieuw wachtwoord" });
    await open.waitFor();
    expect(await other.locator("input[name=password]").count()).toBe(0);
    await other.reload();
    await open.click();
    await other.locator("input[name=password]").waitFor();
    await other.getByText(`Voor ${email}`).waitFor();
    // A reload after the check keeps the password fields.
    await other.reload();
    await other.locator("input[name=password]").waitFor();
    await other.screenshot({ path: `${OUT}/${p.setup.name}/password-new.jpg`, type: "jpeg" });
    await other.locator("input[name=password]").fill(`${PASSWORD}-nieuw`);
    await other.getByRole("button", { name: "Bewaar wachtwoord" }).click();
    await other.getByText("Je wachtwoord is aangepast").waitFor();

    // A used link says so and leaves whoever is signed in alone.
    await other.goto(link);
    await other.getByText(`Je bent nu ingelogd als ${email}. Is deze link voor een ander account, dan ga je daarmee verder en log je hier uit.`).waitFor();
    await open.click();
    await other.getByText("Deze link werkt niet meer").waitFor();
    await other.goto(`${BASE}/wachtwoord`);
    await other.getByText(`Voor ${email}`).waitFor();

    // The link works once, and only the new password opens the account.
    await other.context().clearCookies();
    await other.goto(link);
    await open.click();
    await other.getByText("Deze link werkt niet meer").waitFor();
    await other.screenshot({ path: `${OUT}/${p.setup.name}/password-link-used.jpg`, type: "jpeg" });
    await page.goto(`${BASE}/inloggen`);
    await page.locator("input[name=email]:visible").fill(email);
    await page.locator("input[name=password]:visible").fill(PASSWORD);
    await p.button("Inloggen").click();
    await page.getByText("E-mailadres of wachtwoord klopt niet.").waitFor();
    await page.locator("input[name=password]:visible").fill(`${PASSWORD}-nieuw`);
    await p.button("Inloggen").click();
    await page.getByRole("link", { name: /nu aan de beurt/ }).waitFor();
  } catch (error) {
    await p.look("STUCK").catch(() => {});
    await other.screenshot({ path: `${OUT}/${p.setup.name}/STUCK-other.jpg`, type: "jpeg" }).catch(() => {});
    throw error;
  } finally {
    await p.close();
  }
  // One refused log-in.
  expect(p.problems.filter((x) => /status of 400/.test(x))).toHaveLength(1);
  expect(p.problems.filter((x) => !/status of 400/.test(x)), `see ${OUT}/${p.setup.name}`).toEqual([]);
});
