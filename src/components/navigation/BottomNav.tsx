"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { NAV_TABS } from "./_shared";

// Fixed bottom tab bar for the mobile/responsive layout. Hidden from `md` up,
// where the desktop header nav takes over.
export const BottomNav = () => {
  const pathname = usePathname();

  // Hidden on the immersive manga detail/reader pages and in the admin area.
  if (pathname.startsWith("/manga/") || pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <nav
      aria-label="Үндсэн цэс"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-200 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto flex max-w-[1540px] items-stretch">
        {NAV_TABS.map(({ href, label, Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                  active
                    ? "text-neutral-900"
                    : "text-neutral-400 hover:text-neutral-600"
                }`}
              >
                <Icon size={22} strokeWidth={active ? 2.4 : 2} aria-hidden />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
