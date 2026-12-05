import * as React from "react";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export function MarketplaceFooter({ className }: { className?: string }) {
  const t = useTranslations("footer");
  return (
    <footer
      className={cn(
        "bg-bg-steel text-text-on-steel border-border-subtle border-t px-4 py-12 sm:px-6",
        className
      )}
    >
      <div className="mx-auto mb-12 grid max-w-[var(--size-max-width)] grid-cols-1 gap-8 md:grid-cols-4">
        <div>
          <h3 className="mb-4 text-lg font-bold tracking-tight" translate="no">
            ZiaXpress
          </h3>
          <p className="text-sm leading-relaxed opacity-90">
            The trusted multi-vendor marketplace connecting buyers and independent sellers across
            Tanzania with reliable mobile-money verification.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Marketplace</h4>
          <ul className="space-y-2 text-sm opacity-90">
            <li>
              <Link href={routes.about()} className="hover:underline">
                About us
              </Link>
            </li>
            <li>
              <Link href={routes.help()} className="hover:underline">
                Help & Support
              </Link>
            </li>
            <li>
              <Link href={routes.registerSeller()} className="font-semibold hover:underline">
                {t("sellOnZia")}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Legal</h4>
          <ul className="space-y-2 text-sm opacity-90">
            <li>
              <Link href={routes.terms()} className="hover:underline">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href={routes.privacy()} className="hover:underline">
                Privacy Policy
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Preferences</h4>
          <div className="flex flex-col gap-3">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </div>
      <div className="border-border-strong/30 mx-auto flex max-w-[var(--size-max-width)] flex-col items-center justify-between border-t pt-8 text-xs opacity-80 sm:flex-row">
        <p>
          &copy;{" "}
          <Suspense fallback={<span>2025</span>}>
            <CurrentYear />
          </Suspense>{" "}
          <span translate="no">ZiaXpress</span>. All rights reserved.
        </p>
        <p className="mt-2 sm:mt-0">Built for Tanzania (TZS)</p>
      </div>
    </footer>
  );
}
