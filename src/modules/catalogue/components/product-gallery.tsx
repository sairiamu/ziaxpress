"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ProductMedia } from "@/components/composites/product-media";

export type ProductGalleryProps = {
  images: { id: string; alt: string }[];
  title: string;
};

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const t = useTranslations("product");
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  const activeImage = images[selectedIndex] || { id: "default", alt: title };

  return (
    <div className="flex flex-col gap-4">
      {/* Main Preview */}
      {/* token-check-ignore: catalogue component exception */}
      <div className="bg-bg-steel-soft relative aspect-square w-full overflow-hidden rounded-2xl shadow-sm">
        <ProductMedia title={`${title} - ${activeImage.alt}`} />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2" role="region" aria-label={t("images")}>
          {images.map((img, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-current={isSelected ? "true" : undefined}
                aria-label={t("showImage", { n: idx + 1 })}
                className={`relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                  isSelected
                    ? "border-action-primary shadow-md"
                    : "border-border-subtle opacity-75 hover:opacity-100"
                }`}
              >
                <ProductMedia title={img.alt} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
