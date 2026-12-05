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
    "/%25252f%25252fevil.com",
    "/account/%252f%252fevil.com",
    "/%3a%2f%2fevil.com",
    "/account/%2e%2e/admin",
    "/account/%252e%252e/admin",
    "/account/..%2fadmin",
    "/account/./x",
    "/account/%25252e%25252e/admin",
    "/account/%00admin",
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
    expect(safeRedirectPath("/reset-password", "en")).toBe("/reset-password");
  });

  it("builds a locale-prefixed login URL with a validated next parameter", () => {
    expect(localeLoginDestination("en", "//evil.com")).toEqual({
      href: "/login?next=%2Faccount",
      locale: "en",
    });
  });
});
