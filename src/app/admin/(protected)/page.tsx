import {
  BookOpen,
  Eye,
  Layers,
  MessageCircle,
  Star,
  Users,
} from "lucide-react";
import Link from "next/link";

import { StatCard } from "@/components/admin";
import { getOverviewStats } from "@/lib/admin/stats";

// Admin dashboard: site-wide stat cards + quick links.
export default async function AdminDashboardPage() {
  const stats = await getOverviewStats();

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 md:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900">
            Хяналтын самбар
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Цуглуулга болон уншигчдын тойм.
          </p>
        </div>
        <Link
          href="/admin/series/new"
          className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          Цуврал үүсгэх
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard icon={BookOpen} label="Цуврал" value={stats.total_series} />
        <StatCard icon={Layers} label="Бүлэг" value={stats.total_chapters} />
        <StatCard icon={Users} label="Цорын ганц уншигч" value={stats.unique_readers} />
        <StatCard icon={Eye} label="Нийт үзсэн" value={stats.total_views} />
        <StatCard icon={Star} label="Реакц" value={stats.total_reactions} />
        <StatCard
          icon={MessageCircle}
          label="Сэтгэгдэл"
          value={stats.total_comments}
        />
      </div>

      <div className="mt-8">
        <Link
          href="/admin/series"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:opacity-70"
        >
          Бүх цувралыг харах →
        </Link>
      </div>
    </main>
  );
}
