"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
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
  const [reducedMotion] = React.useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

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
    const touch = e.touches.item(0);
    if (touch) touchStartX.current = touch.clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touch = e.changedTouches.item(0);
    if (!touch) return;
    const diff = touchStartX.current - touch.clientX;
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
      // token-check-ignore: the carousel shares the landing container's specified 1100px maximum width
      className="focus-visible:ring-focus-ring relative mx-auto flex w-full max-w-[1100px] flex-col items-center focus-visible:ring-2 focus-visible:outline-none"
    >
      {/* token-check-ignore: fixed card width and clamp height keep the carousel card group compact at short viewports */}
      <div className="relative mx-auto h-[calc(clamp(280px,42svh,320px)+16px)] w-full max-w-[642px] overflow-x-clip">
        {slides.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          const isPrev = idx === (activeIndex - 1 + total) % total;
          const isNext = idx === (activeIndex + 1) % total;

          let positionClass = "pointer-events-none opacity-0";
          if (isCurrent) {
            positionClass = "left-1/2 z-20 -translate-x-1/2 opacity-100";
          } else if (isPrev) {
            positionClass = "left-1/2 z-10 -translate-x-[105%] scale-[0.88] opacity-[0.85]";
          } else if (isNext) {
            positionClass = "left-1/2 z-10 translate-x-[5%] scale-[0.88] opacity-[0.85]";
          }

          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${total}`}
              onClick={(event) => {
                if (!isCurrent) {
                  event.preventDefault();
                  if (isPrev) handlePrev();
                  if (isNext) handleNext();
                }
              }}
              // token-check-ignore: specified mobile and desktop card dimensions; offsets are relative to the centered card
              className={`absolute top-1/2 h-[clamp(280px,42svh,320px)] w-[220px] -translate-y-1/2 transition-[transform,opacity] duration-300 ease-out sm:w-[260px] ${positionClass}`}
            >
              {slide.type === "ad" && slide.ad ? (
                // token-check-ignore
                <div
                  className={`bg-bg-panel text-text-primary border-border-subtle flex h-full flex-col justify-between rounded-xl border p-4 text-center shadow-md ${isCurrent ? "" : "[&_a]:hidden"}`}
                >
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
                <div className="relative h-full">
                  {slide.sponsored && (
                    <>
                      {/* token-check-ignore */}
                      <span className="bg-action-primary text-on-action-primary absolute top-2 left-2 z-30 rounded-full px-2 py-0.5 text-[10px] font-bold shadow">
                        {t("sponsored")}
                      </span>
                    </>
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
                    // token-check-ignore: card uses the specified fixed carousel dimensions
                    className={`h-full w-full [&_h3]:mb-1 [&_h3]:line-clamp-1 [&_h3]:leading-tight [&>div:last-child]:p-2 [&>div:last-child>div:last-child>div:first-child]:mb-1 ${isCurrent ? "" : "[&_button]:hidden"}`}
                    mediaClassName="aspect-[4/3]"
                  />
                </div>
              ) : null}
            </div>
          );
        })}

        {/* Small round arrows just outside active card (hidden on touch devices) */}
        <div className="pointer-events-none absolute inset-y-0 right-0 left-0 z-30 hidden items-center justify-between sm:flex">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrev}
            aria-label="Previous slide"
            className="bg-bg-panel/90 hover:bg-bg-panel pointer-events-auto h-8 w-8 rounded-full p-0 shadow backdrop-blur"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleNext}
            aria-label="Next slide"
            className="bg-bg-panel/90 hover:bg-bg-panel pointer-events-auto h-8 w-8 rounded-full p-0 shadow backdrop-blur"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Dots and Pause/Play Control below */}
      <div className="mt-3 flex h-6 shrink-0 items-center justify-center gap-3">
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
