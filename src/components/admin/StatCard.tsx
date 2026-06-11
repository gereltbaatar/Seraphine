import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

const compact = (n: number) =>
  n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(1)}M`
    : n >= 1_000
      ? `${(n / 1_000).toFixed(1)}K`
      : `${n}`;

// A single dashboard metric: icon, big number, label.
export const StatCard = ({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
}) => (
  <Card>
    <CardContent className="flex items-center gap-4 p-5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
        <Icon size={20} aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-2xl font-extrabold tabular-nums text-neutral-900">
          {compact(value)}
        </p>
        <p className="truncate text-sm text-neutral-500">{label}</p>
      </div>
    </CardContent>
  </Card>
);
