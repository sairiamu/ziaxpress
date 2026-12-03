"use client";

import { SearchBar } from "@/components/composites/search-bar";
import { ProductCard } from "@/components/composites/product-card";
import { StoreCard } from "@/components/composites/store-card";
import { StatCard } from "@/components/composites/stat-card";
import { EmptyState } from "@/components/composites/empty-state";
import { PageHeader } from "@/components/composites/page-header";
import { NativeSelect } from "@/components/ui/native-select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatTzs } from "@/lib/money";

export function CompositesDemo() {
  return (
    <div className="bg-bg-page text-text-primary mx-auto min-h-screen max-w-[var(--size-max-width)] space-y-12 p-8">
      <PageHeader
        title="Composite Components Showcase"
        description="All ZiaXpress design system composite components rendered for review."
      />

      <section className="space-y-4">
        <h2 className="border-border-subtle border-b pb-2 text-xl font-bold">1. PageHeader</h2>
        <PageHeader
          title="Sample Page Title"
          description="Sample description text for the page header."
        />
      </section>

      <section className="space-y-4">
        <h2 className="border-border-subtle border-b pb-2 text-xl font-bold">2. SearchBar</h2>
        <div className="max-w-md">
          <SearchBar onSubmitQuery={() => {}} placeholder="Search shops or products..." />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="border-border-subtle border-b pb-2 text-xl font-bold">
          3. NativeSelect & Avatar
        </h2>
        <div className="grid max-w-lg grid-cols-1 gap-4 sm:grid-cols-2">
          <NativeSelect defaultValue="tzs" onChange={() => {}}>
            <option value="tzs">Tanzanian Shilling (TZS)</option>
            <option value="usd">US Dollar (USD)</option>
          </NativeSelect>
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback>AS</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-semibold">Amina Seller</div>
              <div className="text-text-muted text-xs">Seller</div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="border-border-subtle border-b pb-2 text-xl font-bold">4. StatCards</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <StatCard label="Total Revenue" value={formatTzs(2450000)} hint="+12% from last week" />
          <StatCard label="Active Orders" value="8" hint="Requires attention" />
          <StatCard label="Store Rating" value="4.9 / 5.0" />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="border-border-subtle border-b pb-2 text-xl font-bold">5. ProductCards</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <ProductCard
            title="Kitenge Ankara Fabric (6 yards)"
            price={45000}
            storeName="Mama Aisha Textiles"
            href="#"
            action="add"
            onAction={() => {}}
          />
          <ProductCard
            title="Tanzanite Silver Pendant"
            price={350000}
            isPriceFrom
            storeName="Arusha Gems"
            href="#"
            action="choose"
            onAction={() => {}}
          />
          <ProductCard
            title="Organic Kilimanjaro Coffee"
            price={25000}
            storeName="Kibo Roasters"
            href="#"
            action="soldOut"
            onAction={() => {}}
          />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="border-border-subtle border-b pb-2 text-xl font-bold">6. StoreCards</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <StoreCard
            name="Mama Aisha Textiles"
            location="Kariakoo, Dar es Salaam"
            productCount={24}
            href="#"
          />
          <StoreCard name="Ruaha Crafts" location="Iringa Town" productCount={18} href="#" />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="border-border-subtle border-b pb-2 text-xl font-bold">7. EmptyState</h2>
        <EmptyState
          title="No orders found"
          description="When customers place orders from your store, they will appear here."
        />
      </section>
    </div>
  );
}
