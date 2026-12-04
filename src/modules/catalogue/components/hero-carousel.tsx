"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ProductCard, ProductCardProps } from "@/components/composites/product-card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Play, Pause } from "@/components/icons";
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
      sponsored: false,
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
  const [userPaused, setUserPaused] = React.useState(false);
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

  // Visibility change listener (pause when tab hidden)
  React.useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        setIsPaused(true);
      } else {
        setIsPaused(false);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // Auto-advance every 5s
  React.useEffect(() => {
    if (reducedMotion || isPaused || userPaused || total <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 5000);
    return () => clearInterval(interval);
  }, [reducedMotion, isPaused, userPaused, total]);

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
      {/* Stage with clamp height */}
      <div className="relative flex h-[clamp(200px,34dvh,340px)] items-center justify-center">
        {slides.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          const isPrev = idx === (activeIndex - 1 + total) % total;
          const isNext = idx === (activeIndex + 1) % total;

          let transformClass = "opacity-0 pointer-events-none scale-75 translate-x-0 z-0 hidden";
          if (isCurrent) {
            transformClass = "opacity-100 scale-100 translate-x-0 z-20 shadow-lg border border-border-strong";
          } else if (isPrev) {
            transformClass = "opacity-70 scale-85 -translate-x-[55%] z-10 cursor-pointer hidden sm:block";
          } else if (isNext) {
            transformClass = "opacity-70 scale-85 translate-x-[55%] z-10 cursor-pointer hidden sm:block";
          }

          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              aria-roledescription="slide"
              aria-label={`${activeIndex + 1} of ${total}`}
              onClick={() => {
                if (isPrev) handlePrev();
                if (isNext) handleNext();
              }}
              className={`absolute w-[260px] sm:w-[300px] transition-transform duration-300 ease-out ${transformClass}`}
            >
              {slide.type === "ad" && slide.ad ? (
                <div className="bg-bg-panel text-text-primary border-border-subtle flex h-[280px] flex-col justify-between rounded-2xl border p-5 text-center shadow-md">
                  <div>
                    {slide.sponsored && (
                      <span className="bg-action-primary text-on-action-primary mb-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold">
                        {t("sponsored")}
                      </span>
                    )}
                    <h3 className="text-lg font-extrabold tracking-tight">{slide.ad.title}</h3>
                    <p className="text-text-muted mt-2 text-xs">{slide.ad.subtitle}</p>
                  </div>
                  {slide.ad.ctaHref && slide.ad.ctaLabel && (
                    <Button
                      asChild
                      className="bg-action-primary text-on-action-primary hover:bg-action-primary-hover rounded-full text-xs font-bold"
                    >
                      <a href={slide.ad.ctaHref}>{slide.ad.ctaLabel}</a>
                    </Button>
                  )}
                </div>
              ) : slide.product ? (
                <div className="relative">
                  {slide.sponsored && (
                    <span className="bg-action-primary text-on-action-primary absolute top-2 left-2 z-30 rounded-full px-2 py-0.5 text-[10px] font-bold shadow">
                      {t("sponsored")}
                    </span>
                  )}
                  <ProductCard
                    title={slide.product.title}
                    price={slide.product.price}
                    isPriceFrom={slide.product.isPriceFrom}
                    storeName={slide.product.storeName}
                    href={`/p/${slide.product.slug}`}
                    action={slide.product.action}
                    actionLabel={slide.product.actionLabel || t("add")}
                    onAction={() => onQuickAdd?.(slide.product!.id)}
                  />
                </div>
              ) : null}
            </div>
          );
        })}

        {/* Small round arrows just outside active card (hidden on touch devices) */}
        <div className="absolute inset-x-4 top-1/2 hidden -translate-y-1/2 justify-between pointer-events-none sm:flex z-30">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrev}
            aria-label="Previous slide"
            className="pointer-events-auto h-8 w-8 rounded-full bg-bg-panel/90 p-0 shadow backdrop-blur hover:bg-bg-panel"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleNext}
            aria-label="Next slide"
            className="pointer-events-auto h-8 w-8 rounded-full bg-bg-panel/90 p-0 shadow backdrop-blur hover:bg-bg-panel"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Dots and Pause/Play Control below */}
      <div className="mt-2 flex items-center justify-center gap-3">
        <div className="flex items-center gap-1.5">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-200 ${
                idx === activeIndex
                  ? "bg-action-primary w-5"
                  : "bg-border-strong hover:bg-text-muted w-2"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setUserPaused(!userPaused)}
          aria-label={userPaused ? t("play") : t("pause")}
          className="text-text-muted hover:text-text-primary rounded p-1 text-xs"
        >
          {userPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
        </button>
      </div>
    </section>
  );
}
