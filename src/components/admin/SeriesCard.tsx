import { Eye, MessageCircle, Pencil, Star, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const compact = (n: number) =>
  n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(1)}M`
    : n >= 1_000
      ? `${(n / 1_000).toFixed(1)}K`
      : `${n}`;

const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline"> = {
  ongoing: "default",
  completed: "secondary",
  ended: "outline",
};

export type SeriesCardData = {
  id: string;
  title: string;
  status: string;
  cover_image: string;
  views: number;
  rating: number;
  chapter_count: number;
  uniqueReaders: number;
  reactions: number;
  comments: number;
};

// One series in the admin grid: cover art, status, title, and a row of live
// stats (unique readers, views, reactions, comments). Whole card links to the
// series' chapters; a footer button jumps straight to "add chapter".
export const SeriesCard = ({ data }: { data: SeriesCardData }) => (
  <Card className="overflow-hidden pt-0">
    <Link href={`/admin/series/${data.id}`} className="block">
      <div className="relative aspect-16/10 w-full bg-neutral-100">
        <Image
          src={data.cover_image}
          alt={data.title}
          fill
          sizes="(max-width: 768px) 100vw, 360px"
          className="object-cover"
        />
        <Badge
          variant={STATUS_VARIANT[data.status] ?? "default"}
          className="absolute left-3 top-3 capitalize"
        >
          {data.status}
        </Badge>
      </div>
    </Link>

    <CardContent className="px-5">
      <div className="flex items-start justify-between gap-2">
        <h3 className="line-clamp-1 font-bold text-neutral-900">{data.title}</h3>
        <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-neutral-700">
          <Star size={14} className="fill-amber-400 text-amber-400" aria-hidden />
          {data.rating.toFixed(1)}
        </span>
      </div>
      <p className="mt-0.5 text-sm text-neutral-500">
        {data.chapter_count} бүлэг
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <Stat icon={Users} label="Уншигч" value={data.uniqueReaders} />
        <Stat icon={Eye} label="Үзсэн" value={data.views} />
        <Stat icon={Star} label="Реакц" value={data.reactions} />
        <Stat icon={MessageCircle} label="Сэтгэгдэл" value={data.comments} />
      </div>
    </CardContent>

    <CardFooter className="px-5">
      <Link
        href={`/admin/series/${data.id}`}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-neutral-300 py-2 text-sm font-semibold text-neutral-700 transition-colors hover:border-neutral-400"
      >
        <Pencil size={15} aria-hidden />
        Удирдах
      </Link>
    </CardFooter>
  </Card>
);

const Stat = ({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: number;
}) => (
  <div className="flex items-center gap-2 text-neutral-600">
    <Icon size={15} className="shrink-0 text-neutral-400" aria-hidden />
    <span className="font-semibold text-neutral-900">{compact(value)}</span>
    <span className="text-neutral-400">{label}</span>
  </div>
);
