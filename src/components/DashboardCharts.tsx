import { useQuery } from "@tanstack/react-query";
import { BarChart3 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { EmptyState } from "@/components/EmptyState";
import { LoadError } from "@/components/Notice";
import { Skeleton } from "@/components/ui/skeleton";
import { byDay, groupRows, lastDays, type DayPoint, type Group } from "@/lib/analytics";
import { ticketsReport } from "@/lib/api";
import { formatIsoDate, formatMoney, todayIso } from "@/lib/config";
import { errorMessage } from "@/lib/messages";
import { cn } from "@/lib/utils";

const RANGES = [7, 30] as const;

/** "24 Dec", for the axis under each bar. */
const shortDate = (iso: string) => formatIsoDate(iso).replace(/ \d{4}$/, "");

const card = "min-w-0 rounded-xl border border-border bg-card p-5";

function DailyChart({
  title,
  total,
  data,
  dataKey,
  format,
}: {
  title: string;
  total: string;
  data: DayPoint[];
  dataKey: "income" | "tickets";
  format: (value: number) => string;
}) {
  return (
    <figure className={card}>
      <figcaption>
        <h3 className="text-base font-semibold">{title}</h3>
        <p className="mt-1 font-display text-2xl font-bold tabular-nums">{total}</p>
      </figcaption>
      <div className="mt-4 h-56" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="date"
              tickFormatter={shortDate}
              tickLine={false}
              axisLine={{ stroke: "var(--border)" }}
              tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
              minTickGap={16}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              width={44}
              tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            />
            <Tooltip
              cursor={{ fill: "var(--secondary)" }}
              content={({ active, payload }) => {
                const point = payload?.[0]?.payload as DayPoint | undefined;
                if (!active || !point) return null;
                return (
                  <div className="rounded-lg border border-border bg-card px-3 py-2 text-sm shadow-raised">
                    <p className="text-muted-foreground">{formatIsoDate(point.date)}</p>
                    <p className="font-semibold tabular-nums">{format(point[dataKey])}</p>
                  </div>
                );
              }}
            />
            <Bar dataKey={dataKey} fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={32} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

/** How tickets split between two choices, with the numbers written beside the colours. */
function Split({ title, groups }: { title: string; groups: (Group & { color: string })[] }) {
  const all = groups.reduce((sum, g) => sum + g.tickets, 0);
  const percent = (tickets: number) => (all ? Math.round((tickets / all) * 100) : 0);
  return (
    <div>
      <h4 className="text-sm font-semibold">{title}</h4>
      <div className="mt-2 flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
        {groups
          .filter((g) => g.tickets > 0)
          .map((g) => (
            <span key={g.name} className={g.color} style={{ flexGrow: g.tickets }} />
          ))}
      </div>
      <ul className="mt-2 space-y-1 text-sm">
        {groups.map((g) => (
          <li key={g.name} className="flex items-center gap-2">
            <span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-full", g.color)} />
            <span>{g.name}</span>
            <span className="ml-auto text-right tabular-nums">
              <strong>{g.tickets}</strong>{" "}
              <span className="text-muted-foreground">({percent(g.tickets)}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TopList({ title, groups }: { title: string; groups: Group[] }) {
  const most = groups[0]?.tickets ?? 0;
  return (
    <div className={card}>
      <h3 className="text-base font-semibold">{title}</h3>
      <ol className="mt-4 space-y-4">
        {groups.slice(0, 5).map((g) => (
          <li key={g.name} className="text-sm">
            <div className="flex justify-between gap-4">
              <span className="min-w-0 truncate">{g.name}</span>
              <span className="shrink-0 tabular-nums">
                <strong>{g.tickets}</strong>{" "}
                <span className="text-muted-foreground">· {formatMoney(g.income)}</span>
              </span>
            </div>
            <div
              aria-hidden="true"
              className="mt-1.5 h-2 rounded-r bg-primary"
              style={{ width: `${(g.tickets / most) * 100}%` }}
            />
          </li>
        ))}
      </ol>
    </div>
  );
}

function DailyTable({ days }: { days: DayPoint[] }) {
  return (
    <details className={card}>
      <summary className="cursor-pointer text-sm font-semibold">
        Show daily figures as a table
      </summary>
      <table className="mt-4 w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th className="py-2 font-medium">Date</th>
            <th className="py-2 text-right font-medium">Tickets</th>
            <th className="py-2 text-right font-medium">Income</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {[...days].reverse().map((day) => (
            <tr key={day.date} className="border-b border-border last:border-0">
              <td className="py-2">{formatIsoDate(day.date)}</td>
              <td className="py-2 text-right">{day.tickets}</td>
              <td className="py-2 text-right">{formatMoney(day.income)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

/** Sales charts for the admin dashboard, built from the tickets report. */
export function DashboardCharts() {
  const [days, setDays] = useState<(typeof RANGES)[number]>(7);
  const to = todayIso();
  const dates = lastDays(to, days);
  const from = dates[0] ?? to;

  const report = useQuery({
    queryKey: ["tickets-report", { from, to, station: null, ticketClass: null }],
    queryFn: () => ticketsReport({ from, to, station: null, ticketClass: null }),
  });

  let body: ReactNode;
  if (report.isPending) {
    body = (
      <div className="grid gap-4 lg:grid-cols-2" aria-busy="true" aria-label="Loading charts">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  } else if (report.isError) {
    body = <LoadError message={errorMessage(report.error)} onRetry={() => void report.refetch()} />;
  } else if (report.data.totalTickets === 0) {
    body = (
      <EmptyState
        icon={BarChart3}
        title="No sales in this period"
        description="Charts appear here once passengers book tickets."
      />
    );
  } else {
    const { rows, totalTickets, totalMoney } = report.data;
    const points = byDay(rows, dates);
    const split = (
      key: "ticketClass" | "tripType",
      names: [string, string],
      labels: [string, string],
    ) => {
      const groups = groupRows(rows, (r) => r[key]);
      return names.map((name, i) => ({
        name: labels[i] ?? name,
        tickets: groups.find((g) => g.name === name)?.tickets ?? 0,
        income: groups.find((g) => g.name === name)?.income ?? 0,
        color: i === 0 ? "bg-primary" : "bg-success",
      }));
    };
    body = (
      <div className="space-y-4">
        {rows.length < totalTickets ? (
          <p className="text-sm text-muted-foreground">
            The charts show the newest {rows.length} of {totalTickets} tickets.
          </p>
        ) : null}
        <div className="grid gap-4 lg:grid-cols-2">
          <DailyChart
            title="Income per day"
            total={formatMoney(totalMoney)}
            data={points}
            dataKey="income"
            format={formatMoney}
          />
          <DailyChart
            title="Tickets per day"
            total={String(totalTickets)}
            data={points}
            dataKey="tickets"
            format={(n) => `${n} ${n === 1 ? "ticket" : "tickets"}`}
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <TopList
            title="Top routes"
            groups={groupRows(rows, (r) => `${r.source} → ${r.destination}`)}
          />
          <div className={cn(card, "space-y-6")}>
            <h3 className="text-base font-semibold">What passengers choose</h3>
            <Split
              title="Class"
              groups={split("ticketClass", ["First", "Second"], ["First class", "Second class"])}
            />
            <Split
              title="Trip type"
              groups={split("tripType", ["One Way", "Return"], ["One Way", "Return"])}
            />
          </div>
        </div>
        <DailyTable days={points} />
      </div>
    );
  }

  return (
    <section aria-labelledby="sales-heading" className="mt-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="sales-heading" className="text-xl">
          Sales
        </h2>
        <div role="group" aria-label="Period" className="flex gap-1 rounded-xl bg-secondary p-1">
          {RANGES.map((range) => (
            <button
              key={range}
              type="button"
              aria-pressed={days === range}
              onClick={() => setDays(range)}
              className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-semibold focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              Last {range} days
            </button>
          ))}
        </div>
      </div>
      {body}
    </section>
  );
}
