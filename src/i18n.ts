import { getRequestConfig } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { SUPPORTED_LOCALES, type Locale } from "@/config/app";

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !SUPPORTED_LOCALES.includes(locale as Locale)) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  };
});
