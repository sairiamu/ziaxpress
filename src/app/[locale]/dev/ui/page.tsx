// Dev-only UI showcase page. Exempt from internationalization rules.
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { ShowcaseContent } from "./showcase-content";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

type Props = {
  params: Promise<{ locale: string }>;
};

export const instant = false;

export default async function DevUiShowcasePage({ params }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  await params;

  return (
    <div className="bg-bg-page text-text-primary min-h-screen p-6">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="bg-bg-panel border-border flex items-center justify-between rounded-xl border p-6 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold">ZiaXpress UI Showcase & Design System v2</h1>
            <p className="text-muted-foreground text-sm">
              Dev-only page for reviewing tokens, components, and responsive behavior (desktop vs
              360px mobile view).
            </p>
          </div>
          <ThemeToggle />
        </div>

        {/* Side-by-side comparison: Full vs 360px Phone */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Column 1: Full Width View */}
          <div className="space-y-8">
            <h2 className="border-border border-b pb-2 text-lg font-semibold">Full Width View</h2>
            <ShowcaseContent />
          </div>

          {/* Column 2: 360px Phone Frame View */}
          <div className="space-y-4">
            <h2 className="border-border border-b pb-2 text-lg font-semibold">
              360px Mobile Frame View
            </h2>
            <div
              // token-check-ignore: legacy demo page exception
              className="bg-bg-page border-border mx-auto overflow-hidden rounded-3xl border-4 p-4 shadow-xl"
              style={{ width: "360px" }}
            >
              <div className="space-y-6 overflow-x-hidden">
                <ShowcaseContent />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
