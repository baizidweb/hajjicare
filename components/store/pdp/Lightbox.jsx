"use client";

import Image from "next/image";
import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export default function Lightbox({
  images = [],
  productName,
  activeIndex,
  onChange,
  onClose,
}) {
  const image = images[activeIndex];

  function showPrevious() {
    onChange(activeIndex === 0 ? images.length - 1 : activeIndex - 1);
  }

  function showNext() {
    onChange(activeIndex === images.length - 1 ? 0 : activeIndex + 1);
  }

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  });

  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex min-h-screen items-center justify-center bg-foreground/95 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={productName + " image viewer"}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close image viewer"
        className="absolute right-3 top-3 z-20 inline-flex size-10 cursor-pointer items-center justify-center rounded-md border border-inverse/20 bg-surface/10 text-inverse transition-colors hover:bg-surface/20 sm:right-6 sm:top-6"
      >
        <X size={21} />
      </button>

      <div className="relative h-full max-h-screen w-full max-w-6xl">
        <Image
          key={image.url}
          src={image.url}
          alt={image.alt || productName}
          fill
          unoptimized
          sizes="100vw"
          className="select-none object-contain"
        />
      </div>

      {images.length > 1 ? (
        <>
          <button
            type="button"
            onClick={showPrevious}
            aria-label="Previous image"
            className="absolute left-2 top-1/2 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-inverse/20 bg-surface/10 text-inverse transition-colors hover:bg-surface/20 sm:left-6 sm:size-12"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            type="button"
            onClick={showNext}
            aria-label="Next image"
            className="absolute right-2 top-1/2 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-inverse/20 bg-surface/10 text-inverse transition-colors hover:bg-surface/20 sm:right-6 sm:size-12"
          >
            <ChevronRight size={24} />
          </button>
          <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-sm border border-inverse/20 bg-foreground/70 px-3 py-1.5 text-smallall tabular-nums text-inverse">
            {activeIndex + 1} / {images.length}
          </span>
        </>
      ) : null}
    </div>
  );
}
