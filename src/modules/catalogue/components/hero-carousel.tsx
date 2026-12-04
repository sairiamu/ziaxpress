"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ProductCard, ProductCardProps } from "@/components/composites/product-card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { FeaturedSlide } from "../view-models";

export type HeroCarouselProps = {
  slides?: FeaturedSlide[];
  products?: ProductCardProps[];
  onQuickAdd?: (productId: string) => void;
};

export function HeroCarousel({ slides: propSlides, products, onQuickAdd }: HeroCarouselProps) {
  const t = useTranslations("carousel");

  const slides: FeaturedSlide[] =
    propSlides ||
    products?.map((p, idx) => ({
      id: `p-${idx}`,
      type: "product" as const,
      product: {
        id: `p-${idx}`,
        slug: p.href.split("/").pop() || "",
        title: p.title,
        price: p.price,
        isPriceFrom: p.isPriceFrom,
        storeName: p.storeName,
        action: p.action || "add",
        actionLabel: p.actionLabel,
      },
    })) ||
    [];

  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const touchStartX = React.useRef(0);

  const total = slides.length;

  // Prefers reduced motion check
  const [reducedMotion, setReducedMotion] = React.useState(false);
  React.useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Auto-advance every 5s
  React.useEffect(() => {
    if (reducedMotion || isPaused || total <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 5000);
    return () => clearInterval(interval);
  }, [reducedMotion, isPaused, total]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      handlePrev();
    } else if (e.key === "ArrowRight") {
      handleNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]!.clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStartX.current - e.changedTouches[0]!.clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) handleNext();
      else handlePrev();
    }
  };

  if (!total) return null;

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label={t("label")}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative mx-auto w-full max-w-4xl overflow-hidden focus:outline-none"
    >
      <div className="relative flex min-h-[320px] items-center justify-center py-2 sm:min-h-[360px]">
        {slides.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          const isPrev = idx === (activeIndex - 1 + total) % total;
          const isNext = idx === (activeIndex + 1) % total;

          if (!isCurrent && !isPrev && !isNext && total > 3) {
            return null;
          }

          let positionClasses = "opacity-0 pointer-events-none scale-90 translate-x-0 z-0 hidden";
          if (isCurrent) {
            positionClasses =
              "opacity-100 scale-100 translate-x-0 z-20 shadow-xl transition-all duration-300";
          } else if (isPrev) {
            positionClasses =
              "opacity-60 scale-95 -translate-x-[60%] sm:-translate-x-[80%] z-10 blur-[0.5px] transition-all duration-300 hidden sm:block";
          } else if (isNext) {
            positionClasses =
              "opacity-60 scale-95 translate-x-[60%] sm:translate-x-[80%] z-10 blur-[0.5px] transition-all duration-300 hidden sm:block";
          }

          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              aria-roledescription="slide"
              aria-label={`${activeIndex + 1} of ${total}`}
              className={`absolute w-[280px] sm:w-[320px] ${positionClasses}`}
            >
              {slide.type === "ad" && slide.ad ? (
                <div className="bg-bg-panel text-text-primary border-border-subtle flex h-[340px] flex-col justify-between rounded-2xl border p-6 text-center shadow-md">
                  <div>
                    <span className="bg-action-primary text-on-action-primary mb-3 inline-block rounded-full px-3 py-0.5 text-xs font-bold">
                      Featured
                    </span>
                    <h3 className="text-xl font-extrabold tracking-tight">{slide.ad.title}</h3>
                    <p className="text-text-muted mt-2 text-sm">{slide.ad.subtitle}</p>
                  </div>
                  {slide.ad.ctaHref && slide.ad.ctaLabel && (
                    <Button
                      asChild
                      className="bg-action-primary text-on-action-primary hover:bg-action-primary-hover rounded-full font-bold"
                    >
                      <a href={slide.ad.ctaHref}>{slide.ad.ctaLabel}</a>
                    </Button>
                  )}
                </div>
              ) : slide.product ? (
                <ProductCard
                  {...slide.product}
                  href={`/dev/pages/product/${slide.product.slug}`}
                  onAction={() => onQuickAdd?.(slide.product!.id)}
                />
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Navigation Controls */}
      <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between px-2 pointer-events-none">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrev}
          aria-label="Previous slide"
          className="pointer-events-auto h-9 w-9 rounded-full bg-bg-panel/80 p-0 shadow-md backdrop-blur hover:bg-bg-panel"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleNext}
          aria-label="Next slide"
          className="pointer-events-auto h-9 w-9 rounded-full bg-bg-panel/80 p-0 shadow-md backdrop-blur hover:bg-bg-panel"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* Pagination Dots */}
      <div className="mt-2 flex items-center justify-center gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setActiveIndex(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all duration-200 ${
              idx === activeIndex
                ? "bg-action-primary w-6"
                : "bg-border-subtle hover:bg-text-muted w-2"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
