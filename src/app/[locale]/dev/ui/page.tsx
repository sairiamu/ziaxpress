// Dev-only UI showcase page. Exempt from internationalization rules.
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ORDER_STATUS_BADGE,
  PAYMENT_STATUS_BADGE,
  SELLER_APPLICATION_STATUS_BADGE,
} from "@/config/status-badges";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function DevUiShowcasePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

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

function ShowcaseContent() {
  return (
    <div className="space-y-8">
      {/* Semantic Tokens Swatches */}
      <section className="bg-bg-panel border-border space-y-4 rounded-xl border p-6 shadow-sm">
        <h3 className="font-semibold">Semantic Tokens Swatches</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Swatch label="bg-page" bg="bg-bg-page" border="border" />
          <Swatch label="bg-panel" bg="bg-panel" />
          <Swatch label="bg-raised" bg="bg-raised" />
          <Swatch label="bg-steel" bg="bg-steel" text="text-on-steel" />
          <Swatch label="bg-steel-soft" bg="bg-steel-soft" text="text-on-steel" />
          <Swatch label="bg-input" bg="bg-input" />
          <Swatch label="action-primary" bg="action-primary" text="text-on-action-primary" />
          <Swatch label="border-strong" bg="bg-page" border="border-strong" />
        </div>
      </section>

      {/* Elevations */}
      <section className="bg-bg-panel border-border space-y-4 rounded-xl border p-6 shadow-sm">
        <h3 className="font-semibold">Elevations</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-bg-raised elevation-raised rounded-lg p-4">Raised</div>
          <div className="bg-bg-raised elevation-raised-hover rounded-lg p-4">Raised Hover</div>
          <div className="bg-bg-input elevation-inset rounded-lg p-4">Inset</div>
          <div className="bg-bg-panel elevation-pressed rounded-lg p-4">Pressed</div>
        </div>
      </section>

      {/* Buttons */}
      <section className="bg-bg-panel border-border space-y-4 rounded-xl border p-6 shadow-sm">
        <h3 className="font-semibold">Buttons</h3>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button shape="pill">Pill Primary</Button>
          <Button variant="secondary" shape="pill">
            Pill Secondary
          </Button>
          <Button loading>Loading</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Icon">
            ✨
          </Button>
        </div>
      </section>

      {/* Inputs & Labels */}
      <section className="bg-bg-panel border-border space-y-4 rounded-xl border p-6 shadow-sm">
        <h3 className="font-semibold">Inputs & Labels</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="default-input">Standard Input</Label>
            <Input id="default-input" placeholder="Type something..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="error-input">Error Input</Label>
            <Input id="error-input" error placeholder="Invalid input..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="disabled-input">Disabled Input</Label>
            <Input id="disabled-input" disabled value="Disabled value" />
          </div>
        </div>
      </section>

      {/* Chips */}
      <section className="bg-bg-panel border-border space-y-4 rounded-xl border p-6 shadow-sm">
        <h3 className="font-semibold">Chips</h3>
        <div className="flex flex-wrap gap-3">
          <Chip>Unselected Outline</Chip>
          <Chip selected>Selected Outline</Chip>
          <Chip variant="filled">Filled Default</Chip>
          <Chip variant="filled" selected>
            Filled Selected
          </Chip>
          <Chip removable onRemove={() => {}}>
            Removable Chip
          </Chip>
        </div>
      </section>

      {/* Badges */}
      <section className="bg-bg-panel border-border space-y-4 rounded-xl border p-6 shadow-sm">
        <h3 className="font-semibold">Badges (Statuses)</h3>
        <div className="space-y-3">
          <div>
            <h4 className="text-muted-foreground mb-1.5 text-xs font-semibold">Payment Statuses</h4>
            <div className="flex flex-wrap gap-2">
              {Object.entries(PAYMENT_STATUS_BADGE).map(([status, variant]) => (
                <Badge key={status} variant={variant} dot>
                  {status}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-muted-foreground mb-1.5 text-xs font-semibold">Order Statuses</h4>
            <div className="flex flex-wrap gap-2">
              {Object.entries(ORDER_STATUS_BADGE).map(([status, variant]) => (
                <Badge key={status} variant={variant} dot>
                  {status}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-muted-foreground mb-1.5 text-xs font-semibold">
              Seller Application
            </h4>
            <div className="flex flex-wrap gap-2">
              {Object.entries(SELLER_APPLICATION_STATUS_BADGE).map(([status, variant]) => (
                <Badge key={status} variant={variant} dot>
                  {status}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Cards */}
      <section className="bg-bg-panel border-border space-y-4 rounded-xl border p-6 shadow-sm">
        <h3 className="font-semibold">Cards</h3>
        <div className="grid grid-cols-1 gap-4">
          <Card variant="panel">
            <CardHeader>
              <CardTitle>Panel Card Title</CardTitle>
              <CardDescription>Standard dashboard container panel.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm">
                Card content goes here with proper spacing and text contrast.
              </p>
            </CardContent>
            <CardFooter>
              <Button size="sm">Action</Button>
            </CardFooter>
          </Card>

          <Card variant="steel">
            <CardHeader>
              <CardTitle>Steel Storefront Card</CardTitle>
              <CardDescription>Storefront card using text-on-steel.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm">Optimized for storefront listings and headers.</p>
            </CardContent>
          </Card>

          <Card variant="raised" interactive>
            <CardHeader>
              <CardTitle>Interactive Raised Card</CardTitle>
              <CardDescription>Hover and focus elevation effects.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Tabs */}
      <section className="bg-bg-panel border-border space-y-4 rounded-xl border p-6 shadow-sm">
        <h3 className="font-semibold">Tabs (Horizontal Scrollable on Mobile)</h3>
        <Tabs defaultValue="tab1">
          <TabsList>
            <TabsTrigger value="tab1" count={12}>
              Overview
            </TabsTrigger>
            <TabsTrigger value="tab2" count={3}>
              Products
            </TabsTrigger>
            <TabsTrigger value="tab3">Orders</TabsTrigger>
            <TabsTrigger value="tab4">Analytics</TabsTrigger>
            <TabsTrigger value="tab5">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="tab1">Overview tab content area.</TabsContent>
          <TabsContent value="tab2">Products tab content area.</TabsContent>
          <TabsContent value="tab3">Orders tab content area.</TabsContent>
          <TabsContent value="tab4">Analytics tab content area.</TabsContent>
          <TabsContent value="tab5">Settings tab content area.</TabsContent>
        </Tabs>
      </section>

      {/* Skeletons */}
      <section className="bg-bg-panel border-border space-y-4 rounded-xl border p-6 shadow-sm">
        <h3 className="font-semibold">Skeletons</h3>
        <div className="space-y-3">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <div className="flex gap-4 pt-2">
            <Skeleton className="size-12 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Swatch({
  label,
  bg,
  text = "text-foreground",
  border = "border-border",
}: {
  label: string;
  bg: string;
  text?: string;
  border?: string;
}) {
  return (
    <div className={`rounded-lg border p-3 ${bg} ${border} ${text} shadow-sm`}>
      <div className="text-xs font-bold">{label}</div>
      <div className="opacity-85" style={{ fontSize: "10px" }}>
        var(--{label})
      </div>
    </div>
  );
}
