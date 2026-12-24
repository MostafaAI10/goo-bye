import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Banknote, MapPin, Ticket, Users } from "lucide-react";

import { DashboardCharts } from "@/components/DashboardCharts";
import { ADMIN_NAV } from "@/components/nav";
import { LoadError } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { adminDashboard } from "@/lib/api";
import { formatIsoDate, formatMoney, todayIso } from "@/lib/config";
import { errorMessage } from "@/lib/messages";

export const Route = createFileRoute("/_admin/admin/")({
  head: () => ({
    meta: [{ title: "Dashboard | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminDashboardPage,
});

const SHORTCUT_TEXT: Record<string, string> = {
  "/admin/recharge": "Find a passenger and add money to their balance.",
  "/admin/stations": "Add a station and see the stations in the network.",
  "/admin/reports": "See processed tickets for a date range and export them.",
};

function AdminDashboardPage() {
  const stats = useQuery({ queryKey: ["admin-dashboard"], queryFn: adminDashboard });
  const cards = stats.data
    ? [
        { label: "Tickets today", value: String(stats.data.ticketsToday), icon: Ticket },
        { label: "Income today", value: formatMoney(stats.data.incomeToday), icon: Banknote },
        { label: "Registered users", value: String(stats.data.users), icon: Users },
        { label: "Stations", value: String(stats.data.stations), icon: MapPin },
      ]
    : [];

  return (
    <>
      <PageHeader title="Dashboard" description={`Today, ${formatIsoDate(todayIso())}.`} />

      {stats.isPending ? (
        <div
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          aria-busy="true"
          aria-label="Loading figures"
        >
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : stats.isError ? (
        <LoadError message={errorMessage(stats.error)} onRetry={() => void stats.refetch()} />
      ) : (
        <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => (
            <div key={card.label} className="rounded-xl border border-border bg-card p-5">
              <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                <card.icon aria-hidden="true" className="size-4 text-primary" strokeWidth={1.5} />
                {card.label}
              </dt>
              <dd className="mt-3 font-display text-2xl font-bold tabular-nums">{card.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <DashboardCharts />

      <h2 className="mt-10 text-xl">Tasks</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {ADMIN_NAV.filter((item) => item.to !== "/admin").map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-colors duration-150 hover:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <item.icon aria-hidden="true" className="size-6 text-primary" strokeWidth={1.5} />
              <span className="mt-3 flex items-center gap-2 font-semibold">
                {item.label}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-150 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </span>
              <span className="mt-1 text-sm text-muted-foreground">{SHORTCUT_TEXT[item.to]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
