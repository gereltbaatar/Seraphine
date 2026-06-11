import { CalendarDays, Heart, Home, Library } from "lucide-react";

import type { ComponentType } from "react";

export type NavTab = {
  href: string;
  label: string;
  Icon: ComponentType<{ size?: number; strokeWidth?: number }>;
  // Whether this tab owns the current path. Home matches exactly; the others
  // also match their nested routes (e.g. /list/anything).
  match: (pathname: string) => boolean;
};

// Single source of truth for the primary destinations, shared by the desktop
// header nav and the mobile bottom nav.
export const NAV_TABS: NavTab[] = [
  { href: "/", label: "Нүүр", Icon: Home, match: (p) => p === "/" },
  {
    href: "/list",
    label: "Сан",
    Icon: Library,
    match: (p) => p === "/list" || p.startsWith("/list/"),
  },
  {
    href: "/schedule",
    label: "Долоо хоног",
    Icon: CalendarDays,
    match: (p) => p === "/schedule" || p.startsWith("/schedule/"),
  },
  {
    href: "/loved",
    label: "Хайртай",
    Icon: Heart,
    match: (p) => p === "/loved" || p.startsWith("/loved/"),
  },
];
