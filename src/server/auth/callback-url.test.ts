import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/env/server", () => ({
  serverEnv: { NEXT_PUBLIC_APP_URL: "https://ziaxpress.example" },
}));

import { buildAuthEmailRedirectTo, parseAuthEmailCallbackUrl } from "./callback-url";

describe("Supabase email callback template contract", () => {
  it.each([
    { locale: "sw" as const, type: "email", next: "/account/store/dashboard" },
    { locale: "en" as const, type: "email", next: "/account/store/dashboard" },
    { locale: "sw" as const, type: "recovery", next: "/reset-password" },
    { locale: "en" as const, type: "recovery", next: "/reset-password" },
  ])("round-trips $locale $type links through the Supabase template", ({ locale, type, next }) => {
    const redirectTo = buildAuthEmailRedirectTo(locale, next, "seller");
    const templateLink = "{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type={{ .Type }}";
    const substituted = templateLink
      .replace("{{ .RedirectTo }}", redirectTo)
      .replace("{{ .TokenHash }}", "test-token-hash")
      .replace("{{ .Type }}", type);
    const parsed = parseAuthEmailCallbackUrl(substituted, locale);

    expect(parsed).toEqual({
      locale,
      next,
      intent: "seller",
      tokenHash: "test-token-hash",
      type,
    });
  });
});
