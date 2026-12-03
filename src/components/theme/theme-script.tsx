import Script from "next/script";
import { THEME_STORAGE_KEY } from "@/lib/theme";

export function ThemeScript() {
  return (
    <Script
      id="theme-script"
      strategy="beforeInteractive"
      // NOTE: A CSP nonce will be needed here when Content Security Policy is introduced.
      dangerouslySetInnerHTML={{
        __html: `
          (function() {
            try {
              var stored = localStorage.getItem('${THEME_STORAGE_KEY}');
              var theme = stored || 'light';
              if (theme === 'system') {
                theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
              }
              document.documentElement.setAttribute('data-theme', theme);
            } catch (e) {}
          })();
        `,
      }}
    />
  );
}
