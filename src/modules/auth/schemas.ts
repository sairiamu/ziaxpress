import { z } from "zod";

export const authErrorKeys = [
  "nameRequired",
  "nameLength",
  "emailRequired",
  "emailInvalid",
  "passwordRequired",
  "passwordLength",
  "currentPasswordRequired",
  "passwordConfirmRequired",
  "passwordMismatch",
  "termsRequired",
] as const;

export type AuthErrorKey = (typeof authErrorKeys)[number];

export const registrationFields = {
  fullName: z.string().trim().min(2, "nameRequired").max(120, "nameLength"),
  email: z
    .string()
    .trim()
    .min(1, "emailRequired")
    .max(254, "emailInvalid")
    .email("emailInvalid")
    .transform((email) => email.toLowerCase()),
  password: z.string().min(8, "passwordLength").max(72, "passwordLength"),
};

export const registerSchema = z.object({
  ...registrationFields,
  locale: z.enum(["sw", "en"]),
  intent: z.enum(["customer", "seller"]),
  terms: z.literal("accepted", { error: "termsRequired" }),
});

export const loginFields = {
  email: registrationFields.email,
  password: z.string().min(1, "passwordRequired").max(72, "passwordLength"),
};

export const loginSchema = z.object({
  ...loginFields,
  locale: z.enum(["sw", "en"]),
  next: z.string().optional(),
});

export const resendSchema = z.object({
  email: registrationFields.email,
  locale: z.enum(["sw", "en"]),
  intent: z.enum(["customer", "seller"]),
  next: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
  email: registrationFields.email,
  locale: z.enum(["sw", "en"]),
});

export const resetPasswordSchema = z
  .object({
    password: registrationFields.password,
    confirmPassword: z.string().min(1, "passwordConfirmRequired").max(72, "passwordLength"),
    locale: z.enum(["sw", "en"]),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "passwordMismatch",
  });

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "currentPasswordRequired").max(72, "passwordLength"),
  password: registrationFields.password,
});

export type RegistrationField = keyof typeof registrationFields;
export type LoginField = keyof typeof loginFields;
export type ForgotPasswordField = keyof typeof forgotPasswordSchema.shape;
export type ResetPasswordField = "password" | "confirmPassword";
export type ChangePasswordField = keyof typeof changePasswordSchema.shape;

export function getFormDataRecord(formData: FormData): Record<string, FormDataEntryValue> {
  return Object.fromEntries(formData.entries());
}
