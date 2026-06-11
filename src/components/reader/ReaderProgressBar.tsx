"use client";

import { ChevronDown, ChevronUp, Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Floating reader control: a light/dark background toggle, a scroll-progress
// track you can drag to seek, and buttons to jump to the very top / bottom.
export const ReaderProgressBar = ({
  visible,
  dark,
  onToggleTheme,
  onInteractStart,
  onInteractEnd,
}: {
  visible: boolean;
  dark: boolean;
  onToggleTheme: () => void;
  onInteractStart: () => void;
  onInteractEnd: () => void;
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const holdTimer = useRef<number | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      setProgress(Math.min(100, Math.max(0, pct)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Keep the bar pinned while touched, and for a moment after (long enough to
  // outlast the buttons' smooth scroll) so the auto-hide doesn't hide it.
  useEffect(
    () => () => {
      if (holdTimer.current) clearTimeout(holdTimer.current);
    },
    [],
  );
  const holdStart = () => {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
    onInteractStart();
  };
  const holdEnd = () => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => {
      onInteractEnd();
      holdTimer.current = null;
    }, 800);
  };

  const scrollMax = () =>
    document.documentElement.scrollHeight - window.innerHeight;

  const seekToClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const fraction = Math.min(
      1,
      Math.max(0, (clientX - rect.left) / rect.width),
    );
    window.scrollTo({ top: scrollMax() * fraction, behavior: "auto" });
  };

  const iconBtn =
    "flex h-9 w-9 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100";

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 transition-transform duration-300 ${
        visible ? "translate-y-0" : "translate-y-[200%]"
      }`}
    >
      <div
        onPointerDown={holdStart}
        onPointerUp={holdEnd}
        onPointerCancel={holdEnd}
        className="pointer-events-auto flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-1.5 py-1.5 text-neutral-900 shadow-lg"
      >
        <button
          type="button"
          aria-label={dark ? "Цайвар дэвсгэр" : "Бараан дэвсгэр"}
          aria-pressed={dark}
          onClick={onToggleTheme}
          className={iconBtn}
        >
          {dark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
        </button>

        <span className="mx-1 h-5 w-px bg-neutral-200" aria-hidden />

        <div className="flex items-center gap-2.5 px-1">
          <span className="w-9 text-center text-xs font-semibold tabular-nums">
            {Math.round(progress)}%
          </span>
          <div
            ref={trackRef}
            role="slider"
            aria-label="Унших явц"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            tabIndex={0}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              seekToClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (e.buttons === 1) seekToClientX(e.clientX);
            }}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              const delta = (e.key === "ArrowRight" ? 0.05 : -0.05) * scrollMax();
              window.scrollTo({
                top: Math.min(scrollMax(), Math.max(0, window.scrollY + delta)),
                behavior: "auto",
              });
            }}
            className="relative h-6 w-32 cursor-pointer touch-none select-none sm:w-44"
          >
            <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-neutral-200" />
            <div
              className="absolute top-1/2 left-0 h-1 -translate-y-1/2 rounded-full bg-brand"
              style={{ width: `${progress}%` }}
            />
            <div
              className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand ring-2 ring-white"
              style={{ left: `${progress}%` }}
            />
          </div>
        </div>

        <span className="mx-1 h-5 w-px bg-neutral-200" aria-hidden />

        <button
          type="button"
          aria-label="Дээш гүйлгэх"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className={iconBtn}
        >
          <ChevronUp size={18} aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Доош гүйлгэх"
          onClick={() =>
            window.scrollTo({
              top: document.documentElement.scrollHeight,
              behavior: "smooth",
            })
          }
          className={iconBtn}
        >
          <ChevronDown size={18} aria-hidden />
        </button>
      </div>
    </div>
  );
};
