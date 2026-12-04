import { describe, expect, it } from "vitest";
import { localeLoginDestination, safeRedirectPath } from "./redirect";

describe("safeRedirectPath", () => {
  it.each([
    "//evil.com",
    "https://x",
    "/\\evil",
    "/%2f%2fevil.com",
    "/%5cevil.com",
    "/%252f%252fevil.com",
    "javascript:alert(1)",
    "/admin",
    ["/account", "//evil.com"],
  ])("rejects unsafe target %s", (target) => {
    expect(safeRedirectPath(target, "sw")).toBe("/account");
  });

  it("accepts account destinations and the locale home path", () => {
    expect(safeRedirectPath("/account?tab=orders", "en")).toBe("/account?tab=orders");
    expect(safeRedirectPath("/account/store/products", "sw")).toBe("/account/store/products");
    expect(safeRedirectPath("/", "sw")).toBe("/");
  });

  it("builds a locale-prefixed login URL with a validated next parameter", () => {
    expect(localeLoginDestination("en", "//evil.com")).toEqual({
      href: "/account/login?next=%2Faccount",
      locale: "en",
    });
  });
});
