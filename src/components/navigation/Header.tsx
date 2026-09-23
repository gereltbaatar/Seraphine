"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

import { AuthButton } from "./AuthButton";
import { NAV_TABS } from "./_shared";

export const Header = () => {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The manga detail/reader pages are immersive and carry their own top bar;
  // the admin area has its own sidebar/chrome. Hide the global header on both.
  if (pathname.startsWith("/manga/") || pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-white/90 backdrop-blur transition-colors ${
        scrolled ? "border-transparent" : "border-neutral-200"
      }`}
    >
      <div className="relative mx-auto flex h-16 w-full max-w-[1540px] items-center justify-between px-4 md:h-20 md:px-[80px]">
        {/* Left: logo mark */}
        <Link href="/" aria-label="Seraphine M.T — Нүүр" className="shrink-0">
          <Image
            src="/Seraphine.jpg"
            alt=""
            width={44}
            height={44}
            priority
            className="h-10 w-10 rounded-full object-cover ring-1 ring-brand/50 md:h-11 md:w-11"
          />
        </Link>

        {/* Center: page links (desktop) */}
        <nav
          aria-label="Үндсэн цэс"
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-2 md:flex lg:gap-5"
        >
          {NAV_TABS.map(({ href, label, match }) => {
            const active = match(pathname);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "cursor-pointer px-6 py-3 text-[18px] leading-[110%] transition-colors h-[45px]",
                  active ? "font-medium" : "font-light",
                  active
                    ? "text-[#252B37]"
                    : "text-[#535862] hover:text-[#252B37]",
                  href === "/loved" && "rounded-full border border-[#D5D7DA]",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Right: search + auth */}
        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/search"
            aria-label="Хайх"
            className="flex h-[45px] w-[45px] items-center justify-center rounded-full border border-[#D5D7DA] text-[#535862] transition-colors hover:text-[#252B37]"
          >
            <Search size={18} aria-hidden />
          </Link>
          <AuthButton />
        </div>
      </div>
    </header>
  );
};
