"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Share2 } from "@/components/icons";

export type ShareButtonProps = {
  title: string;
  url: string;
};

export function ShareButton({ title, url }: ShareButtonProps) {
  const t = useTranslations("product");
  const [copied, setCopied] = React.useState(false);

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative inline-block">
      <Button variant="outline" size="sm" onClick={handleShare} className="gap-2 rounded-full">
        <Share2 className="h-4 w-4" />
        <span>{t("share")}</span>
      </Button>
      <div aria-live="polite" className="sr-only">
        {copied && t("linkCopied")}
      </div>
      {copied && (
        <span className="bg-bg-panel border-border-strong text-text-primary absolute -bottom-8 left-1/2 -translate-x-1/2 rounded border px-2 py-1 text-xs font-semibold whitespace-nowrap shadow-md">
          {t("linkCopied")}
        </span>
      )}
    </div>
  );
}
