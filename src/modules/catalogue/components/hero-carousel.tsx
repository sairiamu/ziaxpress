"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ProductCard, ProductCardProps } from "@/components/composites/product-card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "@/components/icons";

export type HeroCarouselProps = {
  products: ProductCardProps[];
};

export function HeroCarousel({ products }: HeroCarouselProps) {
  const t = useTranslations("carousel");
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    const scrollAmount = clientWidth * 0.75;
    scrollRef.current.scrollTo({
      left: direction === "left" ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
      behavior: "smooth",
    });
  };

  if (!products.length) return null;

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label={t("label")}
      className="relative w-full overflow-hidden py-4"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-text-primary text-xl font-bold tracking-tight">{t("label")}</h2>
        <div className="hidden gap-2 sm:flex">
          <Button
            variant="outline"
            size="sm"
            onClick={() => scroll("left")}
            aria-label="Previous slide"
            className="h-8 w-8 rounded-full p-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => scroll("right")}
            aria-label="Next slide"
            className="h-8 w-8 rounded-full p-0"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pt-1 pb-4"
      >
        {products.map((p, idx) => (
          /* token-check-ignore: slide width */
          <div key={idx} className="w-[260px] shrink-0 snap-start sm:w-[280px]">
            <ProductCard {...p} />
          </div>
        ))}
      </div>
    </section>
  );
}
