import { getRequestConfig } from "next-intl/server";
import { routing } from "./src/i18n/routing";
import { SUPPORTED_LOCALES, type Locale } from "./src/config/app";

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !SUPPORTED_LOCALES.includes(locale as Locale)) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(`./src/messages/${locale}.json`)).default,
  };
});
