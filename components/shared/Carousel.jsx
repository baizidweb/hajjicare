"use client";

import { Children, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function Carousel({
  children,
  ariaLabel = "Carousel",
  itemClassName = "w-full shrink-0",
  trackClassName = "",
  autoPlay = false,
  interval = 5500,
  showDots = false,
  overlayControls = false,
  overlayDots = false,
  pauseOnHover = false,
  draggable = false,
}) {
  const trackRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0, moved: false });
  const suppressClickRef = useRef(false);
  const items = Children.toArray(children);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  function goTo(index) {
    const safeIndex = (index + items.length) % items.length;
    const item = trackRef.current?.children[safeIndex];
    if (!item) return;

    trackRef.current.scrollTo({ left: item.offsetLeft, behavior: "smooth" });
    setActiveIndex(safeIndex);
  }

  function getNearestIndex(track) {
    let nearest = 0;
    let distance = Number.POSITIVE_INFINITY;

    Array.from(track.children).forEach((item, index) => {
      const next = Math.abs(item.offsetLeft - track.scrollLeft);
      if (next < distance) {
        distance = next;
        nearest = index;
      }
    });

    return nearest;
  }

  function handleScroll() {
    const track = trackRef.current;
    if (!track || dragRef.current.active) return;
    setActiveIndex(getNearestIndex(track));
  }

  function handlePointerDown(event) {
    if (!draggable || event.pointerType !== "mouse" || event.button !== 0) return;

    const track = trackRef.current;
    if (!track) return;

    dragRef.current = {
      active: true,
      startX: event.clientX,
      startScroll: track.scrollLeft,
      moved: false,
    };

    track.setPointerCapture(event.pointerId);
    track.style.scrollBehavior = "auto";
    track.style.scrollSnapType = "none";
    track.style.transition = "none";
    setIsDragging(true);
  }

  function handlePointerMove(event) {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag.active || !track) return;

    const delta = event.clientX - drag.startX;
    if (Math.abs(delta) > 4) drag.moved = true;

    const maxScroll = track.scrollWidth - track.clientWidth;
    const nextScroll = drag.startScroll - delta;

    if (nextScroll < 0) {
      track.scrollLeft = 0;
      track.style.transform = `translateX(${Math.max(-36, nextScroll * 0.25)}px)`;
    } else if (nextScroll > maxScroll) {
      track.scrollLeft = maxScroll;
      track.style.transform = `translateX(${Math.min(36, (maxScroll - nextScroll) * 0.25)}px)`;
    } else {
      track.style.transform = "translateX(0)";
      track.scrollLeft = nextScroll;
      setActiveIndex(getNearestIndex(track));
    }
  }

  function finishPointerDrag(event) {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag.active || !track) return;

    dragRef.current.active = false;
    if (track.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId);
    }

    const nearestIndex = getNearestIndex(track);
    setActiveIndex(nearestIndex);

    track.style.transition = "transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1)";
    track.style.transform = "translateX(0)";
    track.style.scrollBehavior = "smooth";
    track.style.scrollSnapType = "x mandatory";

    if (drag.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }

    const nearestItem = track.children[nearestIndex];
    if (nearestItem) {
      track.scrollTo({ left: nearestItem.offsetLeft, behavior: "smooth" });
    }

    setIsDragging(false);
  }

  function handleClickCapture(event) {
    if (!suppressClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
  }

  useEffect(() => {
    if (!autoPlay || items.length < 2 || (pauseOnHover && isHovered) || isDragging) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      const nextIndex = (activeIndex + 1) % items.length;
      const item = trackRef.current?.children[nextIndex];
      if (!item) return;

      trackRef.current.scrollTo({ left: item.offsetLeft, behavior: "smooth" });
      setActiveIndex(nextIndex);
    }, interval);

    return () => window.clearInterval(timer);
  }, [activeIndex, autoPlay, interval, isDragging, isHovered, items.length, pauseOnHover]);

  if (!items.length) return null;

  const overlayClass = overlayControls || overlayDots;

  return (
    <div
      className={`group relative min-w-0 ${overlayClass ? "overflow-hidden" : ""}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        ref={trackRef}
        onScroll={handleScroll}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointerDrag}
        onPointerCancel={finishPointerDrag}
        onClickCapture={handleClickCapture}
        aria-label={ariaLabel}
        className={`flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scrollbar-none ${draggable ? "select-none" : ""} ${trackClassName}`}
        style={{ touchAction: "pan-y", cursor: draggable ? (isDragging ? "grabbing" : "grab") : undefined }}
      >
        {items.map((item, index) => (
          <div key={index} className={`min-w-0 snap-start ${itemClassName}`}>
            {item}
          </div>
        ))}
      </div>

      {items.length > 1 && showDots ? (
        <div
          className={
            overlayDots
              ? "absolute bottom-4 left-4 z-10 flex items-center gap-2"
              : "mt-4 flex items-center gap-2"
          }
        >
          {items.map((item, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={activeIndex === index ? "true" : undefined}
              className={`h-2 cursor-pointer rounded-full transition-all ${activeIndex === index ? "w-6 bg-primary" : "w-2 bg-white/70 hover:bg-white"}`}
            />
          ))}
        </div>
      ) : null}

      {items.length > 1 ? (
        <div
          className={
            overlayControls
              ? "pointer-events-none absolute inset-y-0 left-0 right-0 z-10 flex items-center justify-between px-3"
              : "mt-4 flex items-center justify-end gap-2"
          }
        >
          <button
            type="button"
            onClick={() => goTo(activeIndex - 1)}
            aria-label="Previous items"
            className={
              overlayControls
                ? "pointer-events-auto inline-flex size-9 cursor-pointer items-center justify-center rounded-md bg-white/90 text-foreground opacity-0 transition-opacity hover:bg-white group-hover:opacity-100 focus-visible:opacity-100"
                : "inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-border bg-surface text-foreground transition-colors hover:border-primary hover:text-primary"
            }
          >
            <ArrowLeft size={17} />
          </button>
          <button
            type="button"
            onClick={() => goTo(activeIndex + 1)}
            aria-label="Next items"
            className={
              overlayControls
                ? "pointer-events-auto inline-flex size-9 cursor-pointer items-center justify-center rounded-md bg-white/90 text-foreground opacity-0 transition-opacity hover:bg-white group-hover:opacity-100 focus-visible:opacity-100"
                : "inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-border bg-surface text-foreground transition-colors hover:border-primary hover:text-primary"
            }
          >
            <ArrowRight size={17} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
