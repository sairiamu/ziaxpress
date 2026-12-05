import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { routes } from "@/config/routes";

export function AuthCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="bg-bg-page flex min-h-dvh items-center justify-center px-4 py-6 sm:px-6">
      <section className="bg-bg-panel border-border-subtle w-full max-w-md rounded-xl border p-5 shadow-sm sm:p-7">
        <header className="mb-6 text-center">
          <Link
            href={routes.home()}
            className="text-text-primary focus-visible:ring-focus-ring inline-flex rounded-sm text-xl font-bold tracking-tight focus-visible:ring-2 focus-visible:outline-none"
          >
            <span translate="no">ZiaXpress</span>
          </Link>
          <h1 className="text-text-primary mt-5 text-xl leading-7 font-bold">{title}</h1>
          <p className="text-text-muted mt-2 text-sm leading-5">{description}</p>
        </header>
        {children}
      </section>
    </main>
  );
}
