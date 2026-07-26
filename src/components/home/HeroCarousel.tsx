"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Manga } from "@/types/manga";
import { PeekSlide } from "./PeekSlide";
import { SingleSlide } from "./SingleSlide";

const AUTOPLAY_MS = 6000;
// Must match the track's transition duration below — the clone-to-real snap
// waits this long so it lands just after the slide finishes.
const TRANSITION_MS = 700;

// Featured manga are fetched on the server (HomePage) and passed in.
export const HeroCarousel = ({ featured }: { featured: Manga[] }) => {
  const count = featured.length;

  if (count === 0) return null;
  if (count === 1) return <SingleSlide manga={featured[0]} />;

  return <PeekCarousel featured={featured} />;
};

const PeekCarousel = ({ featured }: { featured: Manga[] }) => {
  const count = featured.length;
  const slides = [featured[count - 1], ...featured, featured[0]];

  const [pos, setPos] = useState(1); // start on the first real slide
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);

  const realIndex = (((pos - 1) % count) + count) % count;

  // Stepping never leaves the clone range [0, count + 1]. If a step is taken
  // while we're already sitting on a clone, the pending normalisation below
  // hasn't run yet — so wrap to the equivalent real slide first, then move.
  // Without this the position can walk past the last clone and translate the
  // track to an index with no slide, leaving a blank frame.
  const step = useCallback(
    (dir: 1 | -1) => {
      setAnimate(true);
      setPos((p) => {
        const from = p === 0 ? count : p === count + 1 ? 1 : p;
        return from + dir;
      });
    },
    [count],
  );

  // `pos` is deliberately not a dependency: restarting the interval on every
  // move would let a mid-transition tick fire, which cancels the in-flight
  // transform transition and loses its transitionend.
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => step(1), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, step]);

  // Snap off a clone onto its real counterpart with the transition disabled.
  // Driven by an effect rather than transitionend alone, so a dropped or
  // superseded transition event can't strand us on a clone forever.
  useEffect(() => {
    if (pos !== 0 && pos !== count + 1) return;
    const id = setTimeout(() => {
      setAnimate(false);
      setPos(pos === 0 ? count : 1);
    }, TRANSITION_MS);
    return () => clearTimeout(id);
  }, [pos, count]);

  const rafRef = useRef<number>(null);
  useEffect(() => {
    if (animate) return;
    rafRef.current = requestAnimationFrame(() => setAnimate(true));
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, [animate]);

  return (
    <div className="mx-auto flex w-full max-w-385 px-4 pt-6 pb-8 md:px-20 md:pt-12 md:pb-30">
      <section
        aria-roledescription="carousel"
        className="group relative w-full overflow-hidden [--slide-w:100%]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        <div className="relative h-90 sm:h-105 md:h-125 lg:h-140">
          <div
            className={`flex h-full gap-2 ${
              animate
                ? "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                : ""
            }`}
            style={{
              transform: `translateX(calc(50% - (${pos} + 0.5) * var(--slide-w) - ${pos} * 8px))`,
            }}
          >
            {slides.map((manga, i) => {
              const isReal = i >= 1 && i <= count;
              const active = i === realIndex + 1;
              return (
                <PeekSlide
                  key={i}
                  manga={manga}
                  active={active}
                  ariaLabel={
                    isReal
                      ? `${manga.title} — слайд ${i} / ${count}`
                      : manga.title
                  }
                  ariaHidden={!isReal || !active}
                  eager={i <= 2}
                />
              );
            })}
          </div>

          <span className="absolute right-4 top-4 z-10 rounded-lg bg-black/50 px-2.5 py-1 text-xs font-medium text-white/90 backdrop-blur-sm">
            {realIndex + 1} / {count}
          </span>

          <button
            type="button"
            aria-label="Өмнөх слайд"
            onClick={() => step(-1)}
            className="absolute left-3 top-1/2 z-10 hidden -translate-y-1/2 items-center justify-center rounded-full bg-black/40 p-2 text-white transition hover:bg-black/60 focus-visible:opacity-100 md:flex md:opacity-0 md:group-hover:opacity-100"
          >
            <ChevronLeft size={20} aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Дараагийн слайд"
            onClick={() => step(1)}
            className="absolute right-3 top-1/2 z-10 hidden -translate-y-1/2 items-center justify-center rounded-full bg-black/40 p-2 text-white transition hover:bg-black/60 focus-visible:opacity-100 md:flex md:opacity-0 md:group-hover:opacity-100"
          >
            <ChevronRight size={20} aria-hidden />
          </button>
        </div>
      </section>
    </div>
  );
};
