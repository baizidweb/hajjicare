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
  const dragRef = useRef({
    active: false,
    startX: 0,
    startScroll: 0,
    moved: false,
  });
  const suppressClickRef = useRef(false);
  const scrollEndTimerRef = useRef(null);
  const items = Children.toArray(children);
  const infinite = overlayControls && items.length > 1;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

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

  function getLogicalIndex(rawIndex) {
    if (!infinite) return rawIndex;
    if (rawIndex === 0) return items.length - 1;
    if (rawIndex === items.length + 1) return 0;
    return rawIndex - 1;
  }

  function goTo(index) {
    const track = trackRef.current;
    if (!track) return;

    const rawIndex = infinite
      ? index + 1
      : Math.max(0, Math.min(index, items.length - 1));
    const item = track.children[rawIndex];
    if (!item) return;

    track.scrollTo({ left: item.offsetLeft, behavior: "smooth" });
    setActiveIndex(getLogicalIndex(rawIndex));
  }

  function goBy(direction) {
    const track = trackRef.current;
    if (!track) return;

    const currentRawIndex = getNearestIndex(track);
    const nextRawIndex = infinite
      ? Math.max(0, Math.min(currentRawIndex + direction, items.length + 1))
      : Math.max(0, Math.min(currentRawIndex + direction, items.length - 1));
    const item = track.children[nextRawIndex];
    if (!item) return;

    track.scrollTo({ left: item.offsetLeft, behavior: "smooth" });
    setActiveIndex(getLogicalIndex(nextRawIndex));
  }

  function normalizeLoopPosition(track) {
    if (!infinite || dragRef.current.active) return;

    const rawIndex = getNearestIndex(track);
    const targetIndex =
      rawIndex === 0
        ? items.length
        : rawIndex === items.length + 1
          ? 1
          : rawIndex;

    if (targetIndex !== rawIndex) {
      const item = track.children[targetIndex];
      if (item) {
        track.style.scrollBehavior = "auto";
        track.scrollLeft = item.offsetLeft;
        track.style.scrollBehavior = "smooth";
      }
    }

    setActiveIndex(getLogicalIndex(targetIndex));
  }

  function scheduleLoopReset(track) {
    if (!infinite || dragRef.current.active) return;

    window.clearTimeout(scrollEndTimerRef.current);
    scrollEndTimerRef.current = window.setTimeout(() => {
      normalizeLoopPosition(track);
    }, 160);
  }

  function handleScroll() {
    const track = trackRef.current;
    if (!track || dragRef.current.active) return;

    const rawIndex = getNearestIndex(track);
    setActiveIndex(getLogicalIndex(rawIndex));
    scheduleLoopReset(track);
  }

  useEffect(() => {
    const track = trackRef.current;
    if (!infinite || !track) return undefined;

    const firstItem = track.children[1];
    if (firstItem) track.scrollLeft = firstItem.offsetLeft;

    return () => window.clearTimeout(scrollEndTimerRef.current);
  }, [infinite, items.length]);

  function handlePointerDown(event) {
    if (!draggable || event.pointerType !== "mouse" || event.button !== 0)
      return;

    const track = trackRef.current;
    if (!track) return;

    // Native image/link dragging can steal the mouse gesture from the carousel.
    event.preventDefault();
    window.clearTimeout(scrollEndTimerRef.current);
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

    event.preventDefault();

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
      setActiveIndex(getLogicalIndex(getNearestIndex(track)));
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
    setActiveIndex(getLogicalIndex(nearestIndex));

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
    scheduleLoopReset(track);
  }

  function handleClickCapture(event) {
    if (!suppressClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
  }

  useEffect(() => {
    if (
      !autoPlay ||
      items.length < 2 ||
      (pauseOnHover && isHovered) ||
      isDragging
    ) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      if (infinite) {
        goBy(1);
        return;
      }

      const nextIndex = (activeIndex + 1) % items.length;
      goTo(nextIndex);
    }, interval);

    return () => window.clearInterval(timer);
  }, [
    activeIndex,
    autoPlay,
    interval,
    infinite,
    isDragging,
    isHovered,
    items.length,
    pauseOnHover,
  ]);

  if (!items.length) return null;

  const overlayClass = overlayControls || overlayDots;
  const slides = infinite
    ? [
        { item: items[items.length - 1], key: "loop-clone-last" },
        ...items.map((item, index) => ({ item, key: index })),
        { item: items[0], key: "loop-clone-first" },
      ]
    : items.map((item, index) => ({ item, key: index }));

  return (
    <div
      className={`group relative min-w-0 ${overlayClass ? "h-full overflow-hidden" : ""}`}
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
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={handleClickCapture}
        aria-label={ariaLabel}
        className={`flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${draggable ? "select-none" : ""} ${trackClassName}`}
        style={{
          touchAction: "pan-y",
          cursor: draggable ? (isDragging ? "grabbing" : "grab") : undefined,
        }}
      >
        {slides.map(({ item, key }) => (
          <div key={key} className={`min-w-0 snap-start ${itemClassName}`}>
            {item}
          </div>
        ))}
      </div>

      {items.length > 1 && showDots ? (
        <div
          className={
            overlayDots
              ? "pointer-events-auto absolute bottom-4 left-4 z-20 flex items-center gap-2"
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
            onClick={() => goBy(-1)}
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
            onClick={() => goBy(1)}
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
