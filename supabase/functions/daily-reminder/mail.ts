/** Same as `brand.name` in src/config/brand.ts (a test keeps them equal): this runs outside the app. */
export const APP_NAME = "Luktie";
export const APP_URL = "https://luktie.nl";

/** One row of `claim_reminders()`. */
export type Reminder = {
  user_id: string;
  email: string;
  name: string | null;
  streak: number;
  stop_token: string;
  is_last: boolean;
};

/**
 * The first word of the name, or null when it does not look like one. People type their own
 * name at sign-up, so it may not carry a link or markup into someone's inbox.
 */
export function firstName(name: string | null): string | null {
  const first = name?.trim().split(/\s+/)[0] ?? "";
  return /^[\p{L}\p{M}'’-]{1,30}$/u.test(first) ? first : null;
}

export function reminderMail(r: Reminder) {
  const name = firstName(r.name);
  const stopPage = `${APP_URL}/herinnering?stop=${r.stop_token}`;
  const hello = name ? `Hoi ${name},` : "Hoi,";
  const body =
    r.streak > 1
      ? `Je oefent al ${r.streak} dagen op rij, mooi! Heb je vandaag ook een paar minuten?`
      : "Heb je vandaag een paar minuten om te oefenen?";
  const last = r.is_last
    ? "Dit is voorlopig de laatste herinnering. Doe je weer een level, dan mail ik je daarna ook weer."
    : null;
  const why = `Je krijgt deze mail omdat je in ${APP_NAME} een dagelijkse herinnering hebt aangezet.`;

  const p = (text: string) => `<p style="margin:0 0 16px">${text}</p>`;
  return {
    from: `${APP_NAME} <herinnering@luktie.nl>`,
    to: [r.email],
    subject: r.streak > 1 ? `Dag ${r.streak + 1} van je reeks?` : "Een paar minuten oefenen?",
    text: [hello, body, `Verder leren: ${APP_URL}`, last, `${why}\nStoppen: ${stopPage}`].filter(Boolean).join("\n\n"),
    html: `<!doctype html>
<html lang="nl">
<body style="margin:0;padding:24px;background:#ffffff;color:#1b2430;font:16px/1.5 Arial,sans-serif">
<div style="max-width:480px;margin:0 auto">
${p(`<strong style="font-size:20px">${APP_NAME}</strong>`)}
${p(hello)}
${p(body)}
<p style="margin:24px 0"><a href="${APP_URL}" style="display:inline-block;background:#1f5fe0;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:12px">Verder leren</a></p>
${last ? p(last) : ""}
<p style="margin:32px 0 0;font-size:13px;color:#5b6675">${why} <a href="${stopPage}" style="color:#5b6675">Stop de herinneringen</a></p>
</div>
</body>
</html>`,
    // Gives mail apps their own "unsubscribe" button (RFC 8058).
    headers: {
      "List-Unsubscribe": `<${APP_URL}/api/herinnering/stop?token=${r.stop_token}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}
