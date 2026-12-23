"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";

export default function ProductGallery({ images = [], productName }) {
  const validImages = images.filter((image) => image?.url);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = validImages[activeIndex];

  return (
    <div className="min-w-0">
      <div className="relative aspect-square overflow-hidden rounded-md border border-store-border bg-white">
        {activeImage ? (
          <Image
            key={activeImage.url}
            src={activeImage.url}
            alt={activeImage.alt || productName}
            fill
            priority
            unoptimized
            sizes="(max-width: 1023px) 100vw, 54vw"
            className="object-contain p-4 sm:p-7"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-store-muted">
            <ImageOff size={34} strokeWidth={1.3} />
            <span className="text-xs">Product image coming soon</span>
          </div>
        )}
        {validImages.length > 1 ? (
          <span className="absolute bottom-3 right-3 rounded-sm border border-store-border bg-white/90 px-2.5 py-1 text-[10px] font-medium tabular-nums text-store-text-secondary">
            {activeIndex + 1} / {validImages.length}
          </span>
        ) : null}
      </div>

      {validImages.length > 1 ? (
        <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
          {validImages.slice(0, 6).map((image, index) => (
            <button
              key={image.url + index}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={"Show product image " + (index + 1)}
              aria-pressed={activeIndex === index}
              className={
                "relative aspect-square cursor-pointer overflow-hidden rounded-sm border bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary focus-visible:ring-offset-2 " +
                (activeIndex === index
                  ? "border-store-primary"
                  : "border-store-border hover:border-store-primary/50")
              }
            >
              <Image
                src={image.url}
                alt={image.alt || productName + " image " + (index + 1)}
                fill
                unoptimized
                sizes="100px"
                className="object-contain p-1.5"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
