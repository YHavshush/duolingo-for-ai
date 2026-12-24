// Keeps screens that nobody looked at out of the beta preview. See docs/ui-reviews/README.md.
//   node scripts/ui-review.mjs check              which screen files changed since they were last reviewed
//   node scripts/ui-review.mjs record <report.md> the ui-reviewer looked at the app as it is now
//   node scripts/ui-review.mjs files              the screen files as they are now (e2e/up.sh keeps this with the build)
//   node scripts/ui-review.mjs gate               check, but only on the branches that people open
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const records = "docs/ui-reviews";
/** Branches with an address that people use. */
const guarded = ["beta-preview", "main"];

/** Everything under src and public can change a screen, except these. */
const server = /^src\/(app\/api|lib\/analytics)\/|^src\/(instrumentation|proxy\.ts|lib\/coach\/rateLimit)/;
export const isScreenFile = (file) => /^(src|public)\//.test(file) && !/\.test\.tsx?$/.test(file) && !server.test(file);

/** Files whose exact content is in no record. A merge of two reviewed changes to one file is new content. */
export function unreviewed(current, reviews) {
  const seen = new Set(reviews.flatMap((r) => Object.entries(r.files).map(([file, hash]) => `${file} ${hash}`)));
  return Object.keys(current).filter((file) => !seen.has(`${file} ${current[file]}`));
}

/** What is missing before a report counts, from the report and the commands given to the browser. */
export function missing(report, sessions) {
  const out = [];
  if (!/^Hoog open: 0$/m.test(report)) out.push('the report has no line "Hoog open: 0"');
  const looked = Object.entries(sessions).filter(([, log]) => /^\S+ look /m.test(log));
  for (const kind of ["phone", "laptop", "light", "dark"]) {
    if (!looked.some(([name]) => name.split("-").includes(kind))) out.push(`nothing was looked at on "${kind}"`);
  }
  return out;
}

function currentFiles() {
  const files = ["src", "public"]
    .filter((dir) => existsSync(path.join(root, dir)))
    .flatMap((dir) => readdirSync(path.join(root, dir), { recursive: true, withFileTypes: true }))
    .filter((f) => f.isFile())
    .map((f) => path.relative(root, path.join(f.parentPath, f.name)).split(path.sep).join("/"))
    .filter(isScreenFile)
    .sort();
  return Object.fromEntries(files.map((f) => [f, createHash("sha256").update(readFileSync(path.join(root, f))).digest("hex").slice(0, 16)]));
}

const readRecords = () =>
  readdirSync(path.join(root, records))
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(path.join(root, records, f), "utf8")));

function check() {
  const open = unreviewed(currentFiles(), readRecords());
  if (!open.length) return console.log("Every screen file was looked at by the ui-reviewer.");
  console.error(`Not looked at by the ui-reviewer since the last change:\n${open.map((f) => `  ${f}`).join("\n")}\nWhat to do: ${records}/README.md`);
  process.exit(1);
}

function record(reportPath) {
  if (!reportPath || !existsSync(reportPath)) throw new Error("Give the path of the report.");
  const report = readFileSync(reportPath, "utf8");
  const dir = path.dirname(reportPath);
  const sessions = Object.fromEntries(
    readdirSync(dir)
      .filter((name) => existsSync(path.join(dir, name, "actions.log")))
      .map((name) => [name, readFileSync(path.join(dir, name, "actions.log"), "utf8")]),
  );
  const gaps = missing(report, sessions);
  if (!existsSync(path.join(dir, "built.json"))) gaps.push("no build was looked at that e2e/up.sh made");
  if (gaps.length) {
    console.error(`This does not count as a review yet:\n${gaps.map((g) => `  ${g}`).join("\n")}`);
    process.exit(1);
  }
  // Only what was in the build that the reviewer had in front of them.
  const built = JSON.parse(readFileSync(path.join(dir, "built.json"), "utf8"));
  const current = currentFiles();
  const open = unreviewed(current, readRecords()).filter((f) => built[f] === current[f]);
  if (!open.length) return check();
  const name = `${new Date().toISOString().slice(0, 19).replace(/[-:]/g, "")}-${path.basename(dir)}`;
  mkdirSync(path.join(root, records), { recursive: true });
  writeFileSync(path.join(root, records, `${name}.md`), report);
  const files = Object.fromEntries(open.map((f) => [f, current[f]]));
  writeFileSync(path.join(root, records, `${name}.json`), `${JSON.stringify({ report: `${name}.md`, files }, null, 2)}\n`);
  console.log(`Recorded ${open.length} files in ${records}/${name}.json. Commit it with the change.`);
  check();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, argument] = process.argv.slice(2);
  if (command === "check") check();
  else if (command === "record") record(argument);
  else if (command === "files") console.log(JSON.stringify(currentFiles()));
  else if (command === "gate") {
    if (guarded.includes(process.env.VERCEL_GIT_COMMIT_REF) || process.env.VERCEL_ENV === "production") check();
  } else throw new Error("Use check, record, files or gate.");
}
