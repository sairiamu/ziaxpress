import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema, registrationFields } from "./schemas";

describe("auth form schemas", () => {
  it("normalizes full name and email while keeping seller intent outside metadata", () => {
    const result = registerSchema.parse({
      fullName: "  Amina Mwinyi  ",
      email: " AMINA@EXAMPLE.COM ",
      password: "plain password allowed",
      locale: "sw",
      intent: "seller",
      terms: "accepted",
    });

    expect(result.fullName).toBe("Amina Mwinyi");
    expect(result.email).toBe("amina@example.com");
    expect(result.intent).toBe("seller");
    expect(result.password).toBe("plain password allowed");
  });

  it("enforces the password length range and required terms acceptance", () => {
    expect(registrationFields.password.safeParse("1234567").success).toBe(false);
    expect(registrationFields.password.safeParse("x".repeat(73)).success).toBe(false);
    expect(registrationFields.password.safeParse("x".repeat(8)).success).toBe(true);
    expect(
      registerSchema.safeParse({
        fullName: "Amina",
        email: "amina@example.com",
        password: "12345678",
        locale: "en",
        intent: "customer",
        terms: "no",
      }).success
    ).toBe(false);
  });

  it("allows existing short passwords at login while validating email and locale", () => {
    expect(
      loginSchema.safeParse({
        email: "PERSON@example.com",
        password: "p",
        locale: "en",
        next: "//evil.com",
      })
    ).toMatchObject({ success: true });
    expect(
      loginSchema.safeParse({ email: "not-an-email", password: "p", locale: "fr" }).success
    ).toBe(false);
  });
});
