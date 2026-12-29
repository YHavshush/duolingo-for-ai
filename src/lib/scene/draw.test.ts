import { describe, expect, it } from "vitest";
import { esc } from "./draw";
import { ROUNDS } from "./rounds";

describe("text typed by the learner", () => {
  it("is escaped", () => {
    expect(esc(`<img src=x onerror="a('b')">&`)).toBe(
      "&#60;img src=x onerror=&#34;a(&#39;b&#39;)&#34;&#62;&#38;",
    );
  });

  it("cannot add markup through the cake", () => {
    const prop = ROUNDS.taart.play("Taart met de tekst “<img onerror=a('b')>” voor 12 mensen").prop();
    expect(prop).toContain("&#60;img");
    expect(prop).toContain("&#62;");
    expect(prop).not.toContain("<img");
  });

  it("cannot close an attribute or element with quotes", () => {
    const prop = ROUNDS.taart.play("Taart met de tekst '\"><script>' voor 12 mensen").prop();
    expect(prop).toContain("&#34;&#62;&#60;script");
    expect(prop).not.toContain("<script");
  });
});
