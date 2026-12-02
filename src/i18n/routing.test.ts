import { describe, it, expect } from "vitest";
import { routing } from "./routing";
import { SUPPORTED_LOCALES, DEFAULT_LOCALE } from "@/config/app";

describe("i18n Routing Configuration", () => {
  it("derives locales from SUPPORTED_LOCALES in src/config/app.ts", () => {
    expect(routing.locales).toEqual(SUPPORTED_LOCALES);
    expect(routing.locales).toEqual(["sw", "en"]);
  });

  it("sets defaultLocale to sw", () => {
    expect(routing.defaultLocale).toBe(DEFAULT_LOCALE);
    expect(routing.defaultLocale).toBe("sw");
  });

  it("sets localePrefix to always", () => {
    expect(routing.localePrefix).toBe("always");
  });
});
