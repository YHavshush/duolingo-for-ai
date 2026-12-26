import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanEvent } from "./analytics/events";
import { shareApp, shareLink, shareText, sourceOf, SOURCES, withSource } from "./share";

const origin = "https://luktie.nl";
const link = "https://luktie.nl/?via=gedeeld";

describe("sourceOf", () => {
  it("reads only the sources we know", () => {
    for (const source of SOURCES) expect(sourceOf(`?via=${source}`)).toBe(source);
    for (const search of ["", "?via=", "?via=Jan de Vries", "?utm_source=linkedin"]) expect(sourceOf(search)).toBeUndefined();
  });

  it("recognises our own share link", () => {
    expect(shareLink(origin)).toBe(link);
    expect(sourceOf(new URL(shareLink(origin)).search)).toBe("gedeeld");
  });
});

describe("withSource", () => {
  it("hands a known source on, and nothing else", () => {
    expect(withSource("/?start", "?via=linkedin&x=1")).toBe("/?start&via=linkedin");
    expect(withSource("/?start", "?via=Jan de Vries")).toBe("/?start");
    expect(withSource("/?start", "")).toBe("/?start");
  });
});

describe("what is measured", () => {
  it("lets a known source and way of sharing through, and nothing else", () => {
    expect(cleanEvent("start_viewed", {})).not.toBeNull();
    expect(cleanEvent("start_viewed", { via: "linkedin" })).not.toBeNull();
    expect(cleanEvent("start_viewed", { intro: false, via: "linkedin" })).not.toBeNull();
    expect(cleanEvent("start_viewed", { intro: "nee" })).toBeNull();
    expect(cleanEvent("start_viewed", { via: "Jan de Vries" })).toBeNull();
    expect(cleanEvent("app_shared", { way: "copy" })).not.toBeNull();
    expect(cleanEvent("app_shared", { way: "naar Jan" })).toBeNull();
    expect(cleanEvent("app_shared", {})).toBeNull();
  });
});

describe("shareApp", () => {
  afterEach(() => vi.unstubAllGlobals());
  const browser = (share?: () => Promise<void>, writeText = vi.fn(async () => {})) => {
    vi.stubGlobal("navigator", { share, clipboard: { writeText } });
    return writeText;
  };

  it("uses the share sheet", async () => {
    const share = vi.fn(async () => {});
    const writeText = browser(share);
    expect(await shareApp(origin)).toBe("sheet");
    expect(share).toHaveBeenCalledWith({ text: shareText, url: link });
    expect(writeText).not.toHaveBeenCalled();
  });

  it("copies nothing when somebody closes the sheet", async () => {
    const writeText = browser(() => Promise.reject(new DOMException("closed", "AbortError")));
    expect(await shareApp(origin)).toBe("cancelled");
    expect(writeText).not.toHaveBeenCalled();
  });

  it("copies the link without a share sheet, or when it does not open", async () => {
    for (const share of [undefined, () => Promise.reject(new DOMException("no", "NotAllowedError"))]) {
      const writeText = browser(share);
      expect(await shareApp(origin)).toBe("copy");
      expect(writeText).toHaveBeenCalledWith(`${shareText} ${link}`);
    }
  });

  it("says so when copying fails too", async () => {
    browser(undefined, vi.fn(() => Promise.reject(new Error("blocked"))));
    expect(await shareApp(origin)).toBe("failed");
  });
});
