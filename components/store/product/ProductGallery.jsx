"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  ZoomIn,
} from "lucide-react";
import Lightbox from "@/components/store/product/Lightbox";

const SWIPE_THRESHOLD = 45;

export default function ProductGallery({ images = [], productName }) {
  const validImages = images.filter((image) => image?.url);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const pointerStart = useRef(null);
  const suppressClick = useRef(false);

  const activeImage = validImages[activeIndex];
  const hasMultipleImages = validImages.length > 1;

  const showPrevious = useCallback(() => {
    setActiveIndex((current) =>
      current === 0 ? validImages.length - 1 : current - 1
    );
  }, [validImages.length]);

  const showNext = useCallback(() => {
    setActiveIndex((current) =>
      current === validImages.length - 1 ? 0 : current + 1
    );
  }, [validImages.length]);

  function handlePointerDown(event) {
    if (!hasMultipleImages || event.button !== 0) return;

    pointerStart.current = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId,
    };
    setIsDragging(true);
    setDragOffset(0);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    if (!pointerStart.current) return;

    const deltaX = event.clientX - pointerStart.current.x;
    const deltaY = event.clientY - pointerStart.current.y;

    // Ignore vertical movement so the page can still scroll naturally.
    if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 8) {
      return;
    }

    setDragOffset(deltaX);
  }

  function handlePointerUp() {
    if (!pointerStart.current) return;

    suppressClick.current = Math.abs(dragOffset) > SWIPE_THRESHOLD;

    if (dragOffset < -SWIPE_THRESHOLD) {
      showNext();
    } else if (dragOffset > SWIPE_THRESHOLD) {
      showPrevious();
    }

    pointerStart.current = null;
    setIsDragging(false);
    setDragOffset(0);
  }

  function handlePointerCancel() {
    pointerStart.current = null;
    setIsDragging(false);
    setDragOffset(0);
  }

  useEffect(() => {
    function handleKeyDown(event) {
      if (isLightboxOpen) return;

      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen, showNext, showPrevious]);

  if (!validImages.length) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-md border border-store-border bg-white text-store-muted">
        <div className="flex flex-col items-center gap-3">
          <ImageOff size={34} strokeWidth={1.3} />
          <span className="text-xs">Product image coming soon</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="grid min-w-0 grid-cols-[64px_minmax(0,1fr)] gap-2.5 sm:grid-cols-[76px_minmax(0,1fr)] sm:gap-3">
        <div className="flex flex-col gap-2">
          {validImages.slice(0, 4).map((image, index) => (
            <button
              key={image.url + index}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={"Show product image " + (index + 1)}
              aria-pressed={activeIndex === index}
              className={
                "relative aspect-square w-full cursor-pointer overflow-hidden rounded-sm border bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary focus-visible:ring-offset-2 " +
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
                sizes="76px"
                className="object-cover"
              />
            </button>
          ))}
          {validImages.length > 4 ? (
            <button
              type="button"
              onClick={() => setIsLightboxOpen(true)}
              className="flex aspect-square w-full cursor-pointer items-center justify-center rounded-sm border border-store-border bg-store-primary/[0.04] text-xs font-semibold text-store-primary transition-colors hover:bg-store-primary/10"
              aria-label={"View all " + validImages.length + " product images"}
            >
              +{validImages.length - 4}
            </button>
          ) : null}
        </div>

        <div
          className="group relative aspect-square min-w-0 touch-pan-y overflow-hidden rounded-md border border-store-border bg-white"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onLostPointerCapture={handlePointerCancel}
        >
          <button
            type="button"
            onClick={() => {
              if (suppressClick.current) {
                suppressClick.current = false;
                return;
              }

              setIsLightboxOpen(true);
            }}
            aria-label="Open product image viewer"
            className="absolute inset-0 z-10 flex cursor-zoom-in items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-store-primary"
          >
            <span className="sr-only">Open image viewer</span>
          </button>

          <div
            className="absolute inset-0"
            style={{
              transform: "translateX(" + dragOffset + "px)",
              transition: isDragging ? "none" : "transform 280ms ease",
            }}
          >
            <Image
              key={activeImage.url}
              src={activeImage.url}
              alt={activeImage.alt || productName}
              fill
              priority
              unoptimized
              draggable={false}
              sizes="(max-width: 1023px) 85vw, 48vw"
              className="pointer-events-none select-none object-cover"
            />
          </div>

          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-between px-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
            {hasMultipleImages ? (
              <>
                <button
                  type="button"
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={showPrevious}
                  aria-label="Previous product image"
                  className="pointer-events-auto inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-store-border bg-white/95 text-store-foreground transition-colors hover:bg-store-primary hover:text-white"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={showNext}
                  aria-label="Next product image"
                  className="pointer-events-auto inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-store-border bg-white/95 text-store-foreground transition-colors hover:bg-store-primary hover:text-white"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            ) : null}
          </div>

          <span className="pointer-events-none absolute right-3 top-3 z-20 inline-flex size-8 items-center justify-center rounded-full border border-store-border bg-white/90 text-store-primary opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <ZoomIn size={16} />
          </span>

          {hasMultipleImages ? (
            <span className="pointer-events-none absolute bottom-3 right-3 z-20 rounded-sm border border-store-border bg-white/90 px-2.5 py-1 text-[10px] font-medium tabular-nums text-store-text-secondary">
              {activeIndex + 1} / {validImages.length}
            </span>
          ) : null}
        </div>
      </div>

      {isLightboxOpen ? (
        <Lightbox
          images={validImages}
          productName={productName}
          activeIndex={activeIndex}
          onChange={setActiveIndex}
          onClose={() => setIsLightboxOpen(false)}
        />
      ) : null}
    </>
  );
}
