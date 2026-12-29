// A player that knows the answers and uses the app only through what is on the screen.
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import type { Browser, BrowserContext, Locator, Page } from "playwright";
import { levels } from "@/content/levels";
import type { Level, Persona, Puzzle } from "@/content/types";
import { cleanEvent } from "@/lib/analytics/events";
import { isFinished, recordAnswer, startRun } from "@/lib/game";
import { reviewLevel } from "@/lib/review";
import { curlyLevel } from "@/lib/text";

const { chromium } = createRequire(import.meta.url)("playwright") as typeof import("playwright");

export const BASE = process.env.PLAY_URL ?? "http://localhost:3100";
// The test makes accounts, so never on an address that may use the real database.
if (!["localhost", "127.0.0.1"].includes(new URL(BASE).hostname)) throw new Error(`PLAY_URL must be this machine, not ${BASE}`);
export const OUT = process.env.PLAY_OUT ?? "/tmp/play";

export const PASSWORD = "oefenen-met-luktie-1";

export type Setup = { name: string; width: number; height: number; dark?: boolean; motion?: boolean };

/** Lesson texts as the screen shows them. */
const shown = levels.map(curlyLevel);

export class Player {
  readonly problems: string[] = [];
  /** What the app would have measured. Nothing leaves this machine. */
  readonly events: { event: string; props: Record<string, unknown> }[] = [];
  private shotCount = 0;
  private where = "start";
  private offline = false;

  private constructor(
    readonly browser: Browser,
    readonly context: BrowserContext,
    readonly page: Page,
    readonly setup: Setup,
  ) {
    page.on("console", (m) => {
      // A save that was under way when the internet went is tried again later.
      if (this.offline && /Saving progress failed/.test(m.text())) return;
      if (m.type() === "error" || /Saving progress failed/.test(m.text())) this.problem(`console: ${m.text().slice(0, 300)}`);
    });
    page.on("pageerror", (e) => this.problem(`page error: ${e.message}`));
    page.on("response", (r) => {
      if (r.status() >= 500) this.problem(`HTTP ${r.status()} ${r.url()}`);
    });
  }

  static async open(setup: Setup): Promise<Player> {
    const browser = await chromium.launch();
    const context = await browser.newContext({
      viewport: { width: setup.width, height: setup.height },
      colorScheme: setup.dark ? "dark" : "light",
      reducedMotion: setup.motion ? "no-preference" : "reduce",
      locale: "nl-NL",
      timezoneId: "Europe/Amsterdam",
      // At 1x a ring that is 3px off looks fine, so look at what a phone really shows.
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    mkdirSync(`${OUT}/${setup.name}`, { recursive: true });
    const player = new Player(browser, context, page, setup);
    // The app does not count browsers driven by a test, so pose as a person and catch the events.
    await context.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }));
    // Notes a landing page that only blinks by, see sawLanding().
    await context.addInitScript(() =>
      new MutationObserver(() => {
        if (document.querySelector('a[href^="/?start"]')) Object.assign(window, { sawLanding: true });
      }).observe(document, { childList: true, subtree: true }),
    );
    await context.route("**/api/stats", async (route) => {
      const { event, props } = route.request().postDataJSON();
      const clean = cleanEvent(event, props);
      if (clean) player.events.push(clean);
      else player.problem(`event the server would refuse: ${event} ${JSON.stringify(props)}`);
      await route.fulfill({ status: 204 });
    });
    return player;
  }

  async close() {
    writeFileSync(`${OUT}/${this.setup.name}/problems.txt`, this.problems.join("\n"));
    await this.browser.close();
  }

  async setOffline(offline: boolean) {
    this.offline = offline;
    await this.context.setOffline(offline);
  }

  problem(text: string) {
    this.problems.push(`[${this.where}] ${text}`);
  }

  /** Screenshot of what the learner sees now, plus the checks that hold for every screen. */
  async look(name: string) {
    this.where = name;
    const n = String(++this.shotCount).padStart(3, "0");
    await this.page.waitForTimeout(this.setup.motion ? 700 : 60);
    await this.page.screenshot({ path: `${OUT}/${this.setup.name}/${n}-${name}.jpg`, type: "jpeg", quality: 80 });
    for (const found of await this.page.evaluate(screenProblems)) this.problem(found);
  }

  /** One element large, to look at closely: spacing, centring, colours. */
  async closeup(name: string, target: Locator) {
    mkdirSync(`${OUT}/closeups`, { recursive: true });
    await target.scrollIntoViewIfNeeded();
    const box = (await target.boundingBox())!;
    const { x, y } = await this.page.evaluate(() => ({ x: scrollX, y: scrollY }));
    // With room around it: a ring or shadow sticks out.
    const left = Math.max(0, box.x + x - 24);
    const top = Math.max(0, box.y + y - 24);
    const clip = { x: left, y: top, width: Math.min(this.setup.width - left, box.width + 48), height: box.y + y + box.height + 24 - top };
    await this.page.screenshot({ path: `${OUT}/closeups/${name}-${this.setup.name}.png`, fullPage: true, clip });
  }

  button(name: string) {
    return this.page.getByRole("button", { name, exact: true });
  }

  link(name: string) {
    return this.page.getByRole("link", { name, exact: true });
  }

  /** "Begin gratis" on the landing page, which is what a new or signed-out visitor gets on "/". */
  landing() {
    return this.link("Begin gratis").first();
  }

  /** Whether the landing page was on the screen at any moment since the last full page load. */
  sawLanding() {
    return this.page.evaluate(() => "sawLanding" in window);
  }

  /** Plays one level from its intro to the result screen, answering every puzzle wrong once (`true`) or only the last one. */
  async level(id: string, persona: Persona, wrongFirst: boolean | "last") {
    const level = shown.find((l) => l.id === id)!;
    const { page } = this;
    await this.button("Start").waitFor();
    await this.look(`${id}-intro`);
    await this.button("Start").click();
    await this.questions(level, persona, wrongFirst);
    await page.getByText("+", { exact: false }).first().waitFor();
    await this.look(`${id}-result`);
    return level;
  }

  /** Plays the review of these questions, from its intro to its last screen. */
  async review(ids: string[], persona: Persona, wrongFirst: boolean | "last") {
    const slots = ids.map((id) => shown.flatMap((l) => l.puzzles).find((p) => p.id === id)!);
    await this.button("Start").waitFor();
    await this.look("herhaling-intro");
    await this.button("Start").click();
    const sheets = await this.questions(reviewLevel(slots), persona, wrongFirst);
    await this.page.getByRole("heading", { name: "Herhaling klaar!" }).waitFor();
    await this.look("herhaling-result");
    return sheets;
  }

  /** Answers every question, until the last one is right. Returns how often material opened by itself. */
  private async questions(level: Level, persona: Persona, wrongFirst: boolean | "last") {
    const { page } = this;
    const { id } = level;
    const last = level.puzzles.at(-1)!.id;
    let run = startRun(level);
    let previous = "";
    const missed = new Set<string>();
    let cards = 0;
    let sheets = 0;
    for (let guard = 0; !isFinished(run); guard++) {
      if (guard > 80) throw new Error(`${id}: the lesson does not end`);
      // Material opens by itself once.
      const sheet = page.locator("dialog[open]");
      if (await sheet.count()) {
        sheets++;
        await this.look(`${id}-material`);
        await sheet.getByRole("button", { name: "Sluiten" }).click();
      }
      const check = page.locator("footer").getByRole("button", { name: "Controleer", exact: true });
      if (!(await check.count())) {
        await this.look(`${id}-card${++cards}`);
        await this.button("Verder").click();
        continue;
      }
      const puzzleId = run.queue[0];
      if (puzzleId === previous) this.problem(`${puzzleId}: the same question twice in a row`);
      previous = puzzleId;
      const repeat = run.done.includes(puzzleId);
      const puzzle = level.puzzles.find((p) => p.id === puzzleId)![persona];
      const wrong = !repeat && !missed.has(puzzleId) && (wrongFirst === "last" ? puzzleId === last : wrongFirst);
      const step = `${puzzleId}-${puzzle.type}${repeat ? "-repeat" : ""}`;
      const heading = (await page.locator("section h1:visible").innerText()).trim();
      if (heading !== plain(puzzle.question)) this.problem(`${step}: expected "${puzzle.question}", saw "${heading}"`);
      if ((await page.getByText("Even herhalen", { exact: true }).count()) !== (repeat ? 1 : 0)) this.problem(`${step}: "Even herhalen" is ${repeat ? "missing" : "shown"}`);
      if (await check.isEnabled()) this.problem(`${step}: "Controleer" works before there is an answer`);
      if (!missed.has(puzzleId)) await this.look(`${step}-1open`);
      await this.answer(puzzle, wrong);
      if (!missed.has(puzzleId)) await this.look(`${step}-2picked`);
      await check.click();
      await page.locator("footer.sheet").waitFor();
      const ok = (await page.locator("footer.sheet-ok").count()) === 1;
      if (ok === wrong) this.problem(`${step}: ${wrong ? "wrong answer was accepted" : "right answer was refused"}`);
      // After a mistake the explanation is there, without a tap.
      if (wrong && puzzle.type !== "waar-of-niet-waar" && !(await page.locator("footer.sheet .sheet-text").count())) {
        this.problem(`${step}: the explanation is folded away after a wrong answer`);
      }
      // The scroll to the answer happens in the next frame.
      await page.waitForTimeout(60);
      if (!missed.has(puzzleId) || wrong) await this.look(`${step}-3${wrong ? "wrong" : "right"}`);
      if (wrong) missed.add(puzzleId);
      run = recordAnswer(run, !wrong);
      await this.button("Verder").click();
    }
    return sheets;
  }

  /** From the result past the card you keep, to what comes after it. */
  async takeCard(id: string) {
    const next = this.page.locator("main button.btn:visible").last();
    await next.click();
    const card = shown.find((l) => l.id === id)!.remember;
    if (!card) return;
    await this.page.getByRole("heading", { name: card.title, exact: true }).waitFor();
    await this.look(`${id}-keep-card`);
    await next.click();
  }

  private async answer(puzzle: Puzzle, wrong: boolean) {
    const { page } = this;
    const option = (text: string) => page.locator("section button.opt:visible").filter({ has: page.getByText(text, { exact: true }) }).first();
    switch (puzzle.type) {
      case "welke-is-beter":
      case "wat-check-je-eerst":
      case "stuur-bij":
      case "klopt-dit": {
        const pick = puzzle.options.find((o) => (o.id === puzzle.correctId) !== wrong)!;
        return option(pick.text).click();
      }
      case "waar-tik-je": {
        const pick = puzzle.options.find((o) => (o.id === puzzle.correctId) !== wrong)!;
        return page.getByRole("button", { name: pick.text, exact: true }).click();
      }
      case "wat-mist-er": {
        const picks = wrong
          ? puzzle.options.filter((o) => !puzzle.correctIds.includes(o.id)).slice(0, 1)
          : puzzle.options.filter((o) => puzzle.correctIds.includes(o.id));
        for (const pick of picks) await option(pick.text).click();
        return;
      }
      case "vul-aan": {
        const right = puzzle.answerIds;
        const ids = wrong ? [...right.slice(0, -1), puzzle.chips.find((c) => !right.includes(c.id))!.id] : right;
        for (const id of ids) await page.locator("section button.opt:visible").getByText(puzzle.chips.find((c) => c.id === id)!.text, { exact: true }).click();
        return;
      }
      case "bouw":
        for (const gap of puzzle.gaps) {
          await page.locator("section button.opt:visible").getByText(gap.options.find((o) => !!o.weak === wrong)!.text, { exact: true }).click();
        }
        return;
      case "waar-of-niet-waar":
        for (const [i, s] of puzzle.statements.entries()) {
          const value = wrong && i === 0 ? !s.isTrue : s.isTrue;
          await page.locator("section ol:visible > li").nth(i).getByRole("button", { name: value ? "Waar" : "Niet waar", exact: true }).click();
        }
        return;
      default:
        for (const [i, item] of puzzle.items.entries()) {
          const target = puzzle.targets.find((t) => (t.id === item.targetId) !== (wrong && i === 0))!;
          await page
            .getByRole("group", { name: item.text, exact: true })
            .getByRole("button", { name: target.text, exact: true })
            .click();
        }
    }
  }
}

function plain(text: string) {
  return text.replace(/\*\*?|`/g, "").trim();
}

/** Runs in the page. What is wrong on any screen, whatever it shows. */
function screenProblems(): string[] {
  const out: string[] = [];
  const width = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > width + 1) out.push(`page is ${document.documentElement.scrollWidth - width}px too wide`);
  const visible = (el: Element) => {
    const box = el.getBoundingClientRect();
    return box.width > 1 && box.height > 1 && (el as HTMLElement).checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) !== false;
  };
  const label = (el: Element) => (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 50);
  const text = document.body.innerText;
  for (const bad of ["undefined", "[object", "NaN", "**", "___"]) if (text.includes(bad)) out.push(`text shows "${bad}"`);
  for (const el of document.querySelectorAll("button, a[href], summary")) {
    if (!visible(el)) continue;
    const box = el.getBoundingClientRect();
    if (box.height < 32 && !el.closest("p")) out.push(`small target ${Math.round(box.width)}x${Math.round(box.height)}: "${label(el)}"`);
    if (box.left < -1 || box.right > width + 1) out.push(`off screen: "${label(el)}"`);
  }
  for (const el of document.querySelectorAll("main *, dialog *")) {
    if (!visible(el) || el.closest("svg, canvas, .sr-only, summary, [aria-hidden=true]") || !el.childNodes.length) continue;
    // Side by side, a text that does not fit runs over its neighbour or out of its row.
    if (getComputedStyle(el).display.endsWith("flex") && !getComputedStyle(el).flexDirection.startsWith("column")) {
      const row = el.getBoundingClientRect();
      const texts = [...el.children].filter((c) => visible(c) && c.textContent!.trim() && !["absolute", "fixed"].includes(getComputedStyle(c).position) && !c.getAnimations().length);
      for (const [i, child] of texts.entries()) {
        const box = child.getBoundingClientRect();
        const next = texts[i + 1]?.getBoundingClientRect();
        if (parseFloat(getComputedStyle(child).marginRight) >= 0 && box.right > row.right + 2) out.push(`text runs out of its row: "${label(child)}"`);
        if (next && next.left >= box.left && box.right > next.left + 2 && box.bottom > next.top + 2 && next.bottom > box.top + 2) {
          out.push(`text over its neighbour: "${label(child)}"`);
        }
      }
    }
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.textContent!));
    if (!own) continue;
    if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0 && getComputedStyle(el).display !== "inline") {
      out.push(`text wider than its box: "${label(el)}"`);
    }
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (size < 11.5) out.push(`text of ${size}px: "${label(el)}"`);
  }
  // The ring around the current level: as much room above as below what is drawn, lip included.
  for (const el of document.querySelectorAll(".node-current")) {
    if (!visible(el)) continue;
    const box = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const ring = getComputedStyle(el, "::after");
    const border = parseFloat(style.borderTopWidth);
    const lip = Math.max(0, ...[...style.boxShadow.matchAll(/0px (\d+)px 0px 0px(?! inset)/g)].map((m) => Number(m[1])));
    const drawn = [...el.querySelectorAll("svg > path, svg > rect")].map((d) => d.getBoundingClientRect());
    const chest = el.classList.contains("chest");
    const top = chest ? Math.min(...drawn.map((d) => d.top)) : box.top;
    const bottom = chest ? Math.max(...drawn.map((d) => d.bottom)) : box.bottom + lip;
    const above = top - (box.top + border + parseFloat(ring.top));
    const below = box.bottom - border - parseFloat(ring.bottom) - bottom;
    if (Math.abs(above - below) > 1.5) out.push(`ring off centre: ${above.toFixed(1)}px above, ${below.toFixed(1)}px below`);
  }
  // The tick on a tapped button never touches its word.
  for (const tick of document.querySelectorAll("[data-picked]")) {
    if (!visible(tick)) continue;
    const mark = tick.getBoundingClientRect();
    for (const node of tick.parentElement!.childNodes) {
      if (node.nodeType !== 3) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      // Glyphs sit inside their line box: leave out the air above and below them.
      const touches = [...range.getClientRects()].some(
        (r) => mark.left < r.right && mark.right > r.left && mark.top < r.bottom - 5 && mark.bottom > r.top + 3,
      );
      if (touches) out.push(`tick over the word: "${label(tick.parentElement!)}"`);
    }
  }
  // Marks show the parts of a prompt: one colour over all of it shows nothing.
  for (const quote of document.querySelectorAll(".quote:has(> .mark)")) {
    const colours = new Set([...quote.children].map((m) => m.className));
    const plain = [...quote.childNodes].some((n) => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.textContent!));
    if (visible(quote) && colours.size === 1 && !plain) out.push("the whole prompt is marked as one part");
  }
  return [...new Set(out)];
}

/** The landing page and the three questions, up to the intro of level 0.1. */
export async function start(p: Player, persona: Persona, measure = true) {
  const { page } = p;
  await page.goto(`${BASE}/`);
  await p.landing().waitFor();
  await p.look("start");
  await p.closeup("start", page.locator("main:visible"));
  await p.landing().click();
  await page.getByRole("progressbar", { name: "Vraag 1 van 3" }).waitFor();
  await p.button("Wat precies?").click();
  await p.look("start-measuring");
  await page.locator("dialog[open]").getByRole("button", { name: measure ? "Prima" : "Liever niet" }).click();
  if (!measure) await page.getByText("We meten niet hoe jij de app gebruikt.").waitFor();
  const before = p.events.length;
  for (const [i, choice] of [persona === "kantoor" ? /kantoor/i : /stud/i, 1, 0].entries()) {
    const options = page.locator("button.opt:visible");
    await page.getByRole("progressbar", { name: `Vraag ${i + 1} van 3` }).waitFor();
    await p.look(`vraag${i + 1}`);
    await p.closeup(`vraag${i + 1}`, page.locator("main:visible"));
    await (typeof choice === "number" ? options.nth(choice) : options.filter({ hasText: choice })).click();
  }
  await p.button("Start je eerste level").waitFor();
  await p.look("plan");
  await p.closeup("plan", page.locator("main:visible"));
  await p.button("Start je eerste level").click();
  if (!measure && p.events.length !== before) p.problem("measured after \"Liever niet\"");
}

/** From "Bewaar je voortgang" to level 0.2 on the path. */
export async function signUp(p: Player, email: string) {
  const { page } = p;
  await page.getByRole("heading", { name: "Bewaar je voortgang" }).waitFor();
  await p.look("save-progress");
  await p.link("Account maken").click();
  await page.getByLabel("E-mailadres").fill(email);
  await page.locator("input[name=password]:visible").fill(PASSWORD);
  await p.look("sign-up");
  await p.button("Account maken").click();
  const node = page.getByRole("link", { name: /nu aan de beurt/ });
  await node.waitFor();
  await p.look("path-after-sign-up");
  await p.closeup("current-level", page.locator("li").filter({ has: node }));
  await node.click();
}
