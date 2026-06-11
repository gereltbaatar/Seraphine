"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

import type { ReactNode } from "react";

import { ReaderProgressBar } from "./ReaderProgressBar";

type ReaderUi = { controlsVisible: boolean; toggleControls: () => void };

const ReaderUiContext = createContext<ReaderUi>({
  controlsVisible: true,
  toggleControls: () => {},
});

/** Read the shared reader-chrome state (top bar + progress bar visibility). */
export const useReaderUi = () => useContext(ReaderUiContext);

// Owns the reader's light/dark background and whether the chrome (top bar +
// floating progress bar) is showing. The chrome hides when scrolling down,
// reappears when scrolling up, and toggles on a tap of the reading area.
export const ReaderFrame = ({ children }: { children: ReactNode }) => {
  const [dark, setDark] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  // While the user operates the control bar (dragging the seek track, tapping
  // the scroll buttons) we scroll programmatically — pause the scroll-driven
  // auto-hide so the bar doesn't vanish mid-action.
  const lockedRef = useRef(false);
  const lock = () => {
    lockedRef.current = true;
    setControlsVisible(true);
  };
  const unlock = () => {
    lockedRef.current = false;
  };

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (lockedRef.current) {
        lastY = y;
        return;
      }
      // Near the top (e.g. just landed on a new chapter) the chrome is shown.
      if (y <= 8) setControlsVisible(true);
      else if (y > 80 && y > lastY + 4) setControlsVisible(false);
      else if (y < lastY - 4) setControlsVisible(true);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <ReaderUiContext.Provider
      value={{
        controlsVisible,
        toggleControls: () => setControlsVisible((v) => !v),
      }}
    >
      <main
        className={`min-h-dvh ${dark ? "dark bg-neutral-900" : "bg-neutral-100"}`}
      >
        {children}
        <ReaderProgressBar
          visible={controlsVisible}
          dark={dark}
          onToggleTheme={() => setDark((d) => !d)}
          onInteractStart={lock}
          onInteractEnd={unlock}
        />
      </main>
    </ReaderUiContext.Provider>
  );
};
