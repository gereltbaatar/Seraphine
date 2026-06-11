import * as React from "react"

const MOBILE_BREAKPOINT = 768

// Tracks whether the viewport is below the mobile breakpoint. Implemented with
// useSyncExternalStore so there's no setState-in-effect (the project's ESLint
// config forbids it) and it stays correct across SSR hydration.
const query = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

const subscribe = (onChange: () => void) => {
  const mql = window.matchMedia(query)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

export function useIsMobile() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false, // server snapshot: assume desktop
  )
}
