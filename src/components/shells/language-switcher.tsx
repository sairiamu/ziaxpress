"use client";

import * as React from "react";
import { usePathname, Link } from "@/i18n/navigation";
import { Globe } from "@/components/icons";

export function LanguageSwitcher() {
  const pathname = usePathname() || "/";
  const isSw = pathname.startsWith("/sw");
  const isEn = pathname.startsWith("/en");

  const swPath = isEn ? pathname.replace(/^\/en/, "/sw") : isSw ? pathname : `/sw${pathname}`;
  const enPath = isSw ? pathname.replace(/^\/sw/, "/en") : isEn ? pathname : `/en${pathname}`;

  return (
    <div className="flex items-center gap-1.5 text-sm" aria-label="Language selector">
      <Globe className="text-text-muted h-4 w-4" aria-hidden="true" />
      <Link
        href={enPath}
        aria-current={isEn ? "page" : undefined}
        className={`rounded px-2 py-1 transition-colors ${
          isEn
            ? "bg-action-primary text-on-action-primary font-semibold"
            : "text-text-muted hover:text-text-primary"
        }`}
      >
        English
      </Link>
      <span className="text-border-strong" aria-hidden="true">
        /
      </span>
      <Link
        href={swPath}
        aria-current={isSw ? "page" : undefined}
        className={`rounded px-2 py-1 transition-colors ${
          isSw
            ? "bg-action-primary text-on-action-primary font-semibold"
            : "text-text-muted hover:text-text-primary"
        }`}
      >
        Kiswahili
      </Link>
    </div>
  );
}
