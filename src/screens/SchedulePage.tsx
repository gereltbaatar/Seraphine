"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

import type { Manga } from "@/types/manga";

// getDay(): 0 = Ням … 6 = Бямба. Табууд Даваагаар эхэлнэ.
const DAYS = [
  { key: 1, label: "Дав" },
  { key: 2, label: "Мяг" },
  { key: 3, label: "Лха" },
  { key: 4, label: "Пүр" },
  { key: 5, label: "Баа" },
  { key: 6, label: "Бям" },
  { key: 0, label: "Ням" },
];
const ORDER = [1, 2, 3, 4, 5, 6, 0]; // Даваа-аар эхэлсэн дараалал

type WeekInfo = { today: number; dates: Record<number, number> };

// `new Date(...)` лүү render дотроос хандахгүйн тулд module scope-д байрлуулав.
const dayOf = (iso: string): number => new Date(iso).getDay();

// useSyncExternalStore-д тогтвортой ref хэрэгтэй тул өдрөөр кэшилнэ.
const SERVER_WEEK: WeekInfo = { today: -1, dates: {} };
let cachedKey = "";
let cachedWeek: WeekInfo = SERVER_WEEK;

const getWeekSnapshot = (): WeekInfo => {
  const now = new Date();
  const key = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  if (key === cachedKey) return cachedWeek;
  cachedKey = key;
  const todayDow = now.getDay();
  const mondayOffset = (todayDow + 6) % 7; // Даваа хүртэлх хоног
  const dates: Record<number, number> = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - mondayOffset + i);
    dates[d.getDay()] = d.getDate();
  }
  cachedWeek = { today: todayDow, dates };
  return cachedWeek;
};
const getWeekServerSnapshot = (): WeekInfo => SERVER_WEEK;
const subscribeNoop = (): (() => void) => () => {};

const STATUS: Record<string, { label: string; className: string }> = {
  released: { label: "Гарсан", className: "bg-neutral-100 text-neutral-500" },
  today: { label: "Өнөөдөр", className: "bg-brand-softloved text-white" },
  upcoming: { label: "Удахгүй", className: "bg-neutral-100 text-neutral-400" },
};

// The catalog is fetched on the server and grouped by update day here.
const SchedulePage = ({ allManga }: { allManga: Manga[] }) => {
  const week = useSyncExternalStore(
    subscribeNoop,
    getWeekSnapshot,
    getWeekServerSnapshot,
  );
  const [selected, setSelected] = useState<number | null>(null);

  const byDay = new Map<number, Manga[]>();
  for (const manga of allManga) {
    const d = dayOf(manga.updatedAt);
    byDay.set(d, [...(byDay.get(d) ?? []), manga]);
  }

  const today = week.today;
  const activeDay = selected ?? (today >= 0 ? today : 1);
  const titles = byDay.get(activeDay) ?? [];
  const activeLabel = DAYS.find((d) => d.key === activeDay)?.label;

  const todayPos = today >= 0 ? ORDER.indexOf(today) : -1;
  const activePos = ORDER.indexOf(activeDay);
  const status =
    todayPos < 0
      ? null
      : activePos < todayPos
        ? STATUS.released
        : activePos === todayPos
          ? STATUS.today
          : STATUS.upcoming;

  return (
    <main className="mx-auto w-full max-w-[1540px] px-4 py-8 md:px-[80px] md:py-12">
      <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 md:text-4xl">
        Долоо хоногийн хуваарь
      </h1>
      <p className="mt-2 text-base text-neutral-500">
        Энэ долоо хоногийн гаралтын хуваарь
      </p>

      <div className="no-scrollbar -mx-4 mt-8 mb-8 flex gap-2.5 overflow-x-auto px-4 md:mx-0 md:px-0">
        {DAYS.map((d) => {
          const isActive = d.key === activeDay;
          const isToday = d.key === today;
          return (
            <button
              key={d.key}
              type="button"
              onClick={() => setSelected(d.key)}
              aria-pressed={isActive}
              className={`flex shrink-0 flex-col items-center gap-0.5 rounded-2xl border px-5 py-3 transition-colors ${
                isToday
                  ? "border-brand bg-brand-soft text-neutral-900"
                  : isActive
                    ? "border-brand text-neutral-900"
                    : "border-neutral-200 text-neutral-600 hover:border-neutral-300"
              }`}
            >
              <span className="text-xs font-medium">{d.label}</span>
              <span className="text-xl font-bold">
                {week.dates[d.key] ?? ""}
              </span>
            </button>
          );
        })}
      </div>

      {titles.length === 0 ? (
        <p className="py-16 text-center text-base text-neutral-500">
          {activeLabel} гарагт гаралт алга.
        </p>
      ) : (
        <ul className="flex flex-col gap-1">
          {titles.map((manga) => (
            <li key={manga.id}>
              <Link
                href={`/manga/${manga.slug}`}
                className="group flex items-center gap-4 rounded-xl p-2.5 transition-colors hover:bg-neutral-100"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-neutral-200">
                  <Image
                    src={manga.coverImage}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-semibold text-neutral-900 group-hover:text-brand">
                    {manga.title}
                  </p>
                  <p className="mt-1 text-sm text-neutral-500">
                    {manga.chapterCount} бүлэг
                  </p>
                </div>
                {status && (
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                  >
                    {status.label}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
};

export default SchedulePage;
