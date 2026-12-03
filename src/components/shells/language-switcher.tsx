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
    <div className="flex items-center gap-1.5 text-xs font-semibold" aria-label="Language selector">
      <Globe className="text-text-muted h-3.5 w-3.5" aria-hidden="true" />
      <Link
        href={swPath}
        aria-current={isSw ? "page" : undefined}
        className={`rounded px-1.5 py-0.5 transition-colors ${
          isSw
            ? "bg-action-primary text-on-action-primary font-bold"
            : "text-text-muted hover:text-text-primary"
        }`}
      >
        SW
      </Link>
      <span className="text-border-strong" aria-hidden="true">
        |
      </span>
      <Link
        href={enPath}
        aria-current={isEn ? "page" : undefined}
        className={`rounded px-1.5 py-0.5 transition-colors ${
          isEn
            ? "bg-action-primary text-on-action-primary font-bold"
            : "text-text-muted hover:text-text-primary"
        }`}
      >
        EN
      </Link>
    </div>
  );
}
