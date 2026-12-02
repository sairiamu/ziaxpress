/**
 * @source docs/CONTEXT/01_PROJECT_OVERVIEW.md
 * @status AGREED
 */
export const APP_NAME = "ZiaXpress" as const;
export const SUPPORTED_LOCALES = ["en", "sw"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const TIMEZONE = "Africa/Dar_es_Salaam" as const;
export const COUNTRY_CODE = "TZ" as const;
export const PHONE_COUNTRY_CALLING_CODE = "+255" as const;
