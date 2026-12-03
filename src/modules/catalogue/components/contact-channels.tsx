"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { whatsappUrl, telUrl, smsUrl } from "@/lib/contact";
import { MessageSquare, Phone, Mail } from "@/components/icons";

export type ContactChannelsProps = {
  callPhone?: string;
  whatsappPhone?: string;
  productTitle?: string;
  productSlug?: string;
};

export function ContactChannels({
  callPhone,
  whatsappPhone,
  productTitle = "",
  productSlug = "",
}: ContactChannelsProps) {
  const t = useTranslations("contact");
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://ziaxpress.com";
  const productUrl = `${baseUrl}/p/${productSlug}`;

  const message = t("message", { title: productTitle, url: productUrl });

  const wa = whatsappPhone ? whatsappUrl(whatsappPhone, message) : null;
  const call = callPhone ? telUrl(callPhone) : null;
  const sms = callPhone ? smsUrl(callPhone, message) : null;

  if (!wa && !call && !sms) return null;

  return (
    <div className="space-y-2" role="group" aria-label={t("label")}>
      <span className="text-text-primary text-xs font-semibold tracking-wider uppercase opacity-85">
        {t("label")}
      </span>
      <div className="flex items-center gap-3">
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("whatsapp")}
            className="bg-bg-steel text-text-on-steel hover:bg-bg-steel-soft focus:ring-focus-ring flex h-11 w-11 items-center justify-center rounded-full shadow-sm transition-transform hover:scale-105 focus:ring-2 focus:outline-none"
          >
            <MessageSquare className="h-5 w-5" aria-hidden="true" />
          </a>
        )}
        {call && (
          <a
            href={call}
            aria-label={t("call")}
            className="bg-bg-steel text-text-on-steel hover:bg-bg-steel-soft focus:ring-focus-ring flex h-11 w-11 items-center justify-center rounded-full shadow-sm transition-transform hover:scale-105 focus:ring-2 focus:outline-none"
          >
            <Phone className="h-5 w-5" aria-hidden="true" />
          </a>
        )}
        {sms && (
          <a
            href={sms}
            aria-label={t("sms")}
            className="bg-bg-steel text-text-on-steel hover:bg-bg-steel-soft focus:ring-focus-ring flex h-11 w-11 items-center justify-center rounded-full shadow-sm transition-transform hover:scale-105 focus:ring-2 focus:outline-none"
          >
            <Mail className="h-5 w-5" aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  );
}
