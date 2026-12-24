import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Download, FileSearch, SearchX } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/EmptyState";
import { Field } from "@/components/Field";
import { LoadError, Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  listStations,
  saveReportExport,
  ticketsReport,
  type ReportFilters,
  type ReportRow,
} from "@/lib/api";
import { CURRENCY, formatIsoDate, formatMoney, todayIso } from "@/lib/config";
import { downloadBlob } from "@/lib/download";
import { errorMessage } from "@/lib/messages";
import { csvCell, validateDateRange } from "@/lib/rules";

interface ReportSearch {
  from?: string;
  to?: string;
  station?: number;
  cls?: string;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const Route = createFileRoute("/_admin/admin/reports")({
  validateSearch: (search: Record<string, unknown>): ReportSearch => {
    const out: ReportSearch = {};
    const from = search["from"];
    const to = search["to"];
    const station = Number(search["station"]);
    const cls = search["cls"];
    if (typeof from === "string" && ISO_DATE.test(from)) out.from = from;
    if (typeof to === "string" && ISO_DATE.test(to)) out.to = to;
    if (Number.isInteger(station) && station > 0) out.station = station;
    if (typeof cls === "string" && cls) out.cls = cls;
    return out;
  },
  head: () => ({
    meta: [{ title: "Tickets report | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: ReportsPage,
});

const ALL = "all";
const selectTrigger =
  "h-12 w-full rounded-lg border-input bg-card px-4 text-base shadow-none focus:ring-2 focus:ring-ring";

function toCsv(rows: ReportRow[]): string {
  const header = [
    "Ticket number",
    "Passenger",
    "Source",
    "Destination",
    "Travel date",
    "Class",
    "Trip type",
    `Price (${CURRENCY})`,
  ];
  const lines = rows.map((r) =>
    [
      r.ticketNumber,
      r.passenger,
      r.source,
      r.destination,
      r.travelDate,
      r.ticketClass,
      r.tripType,
      r.totalPrice.toFixed(2),
    ]
      .map(csvCell)
      .join(","),
  );
  return [header.map(csvCell).join(","), ...lines].join("\r\n");
}

function ReportsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [from, setFrom] = useState(search.from ?? todayIso());
  const [to, setTo] = useState(search.to ?? todayIso());
  const [station, setStation] = useState(search.station ? String(search.station) : ALL);
  const [cls, setCls] = useState(
    search.cls === "First" || search.cls === "Second" ? search.cls : ALL,
  );
  const [rangeError, setRangeError] = useState<string | null>(null);
  const [confirmExport, setConfirmExport] = useState(false);

  const stations = useQuery({ queryKey: ["stations"], queryFn: listStations });

  const applied: ReportFilters | null =
    search.from && search.to && search.from <= search.to
      ? {
          from: search.from,
          to: search.to,
          station: search.station ?? null,
          ticketClass: search.cls === "First" || search.cls === "Second" ? search.cls : null,
        }
      : null;

  const report = useQuery({
    queryKey: ["tickets-report", applied],
    queryFn: () => ticketsReport(applied as ReportFilters),
    enabled: applied !== null,
  });

  const exportReport = useMutation({
    mutationFn: async () => {
      if (!applied || !report.data) throw new Error("No report to export");
      const fileName = `tickets-report_${applied.from}_${applied.to}.csv`;
      const saved = await saveReportExport(applied, fileName);
      // The byte order mark lets spreadsheet apps read names with accents.
      return {
        blob: new Blob(["\ufeff", toCsv(report.data.rows)], { type: "text/csv;charset=utf-8" }),
        fileName: saved.fileName,
      };
    },
    onSuccess: ({ blob, fileName }) => {
      downloadBlob(blob, fileName);
      toast.success("Report exported");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem = validateDateRange(from, to);
    setRangeError(problem);
    if (problem) {
      document.getElementById("date-from")?.focus();
      return;
    }
    void navigate({
      to: ".",
      search: {
        from,
        to,
        ...(station === ALL ? {} : { station: Number(station) }),
        ...(cls === ALL ? {} : { cls }),
      },
    });
  };

  return (
    <>
      <PageHeader
        title="Tickets report"
        description="Tickets processed in a date range, with totals. Filter by station or class if you need to."
      />

      <form
        noValidate
        onSubmit={onSubmit}
        className="rounded-xl border border-border bg-card p-5 sm:p-6"
      >
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <Field
            id="date-from"
            label="Date from"
            type="date"
            value={from}
            max="9999-12-31"
            onChange={(e) => setFrom(e.target.value)}
          />
          <Field
            id="date-to"
            label="Date to"
            type="date"
            value={to}
            max="9999-12-31"
            onChange={(e) => setTo(e.target.value)}
          />
          <div className="space-y-2">
            <Label htmlFor="station-filter" className="text-sm font-semibold">
              Station (optional)
            </Label>
            <Select value={station} onValueChange={setStation}>
              <SelectTrigger id="station-filter" className={selectTrigger}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All stations</SelectItem>
                {(stations.data ?? []).map((s) => (
                  <SelectItem key={s.stationId} value={String(s.stationId)}>
                    {s.name} ({s.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="class-filter" className="text-sm font-semibold">
              Class (optional)
            </Label>
            <Select value={cls} onValueChange={setCls}>
              <SelectTrigger id="class-filter" className={selectTrigger}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Both classes</SelectItem>
                <SelectItem value="First">First class</SelectItem>
                <SelectItem value="Second">Second class</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        {rangeError ? (
          <Notice tone="error" className="mt-5">
            {rangeError}
          </Notice>
        ) : null}
        <Button type="submit" size="lg" className="mt-5">
          View report
        </Button>
      </form>

      <section aria-label="Report results" aria-live="polite" className="mt-8">
        {applied === null ? (
          <EmptyState
            icon={FileSearch}
            title="Choose a date range"
            description="Pick the dates, then select View report to see the tickets and totals."
          />
        ) : report.isPending ? (
          <div className="space-y-4" aria-busy="true" aria-label="Loading report">
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
            </div>
            <Skeleton className="h-64 rounded-xl" />
          </div>
        ) : report.isError ? (
          <LoadError message={errorMessage(report.error)} onRetry={() => void report.refetch()} />
        ) : (
          <>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-muted-foreground">
                {formatIsoDate(applied.from)} to {formatIsoDate(applied.to)}
              </p>
              <Button
                variant="outline"
                disabled={report.data.totalTickets === 0 || exportReport.isPending}
                onClick={() => setConfirmExport(true)}
              >
                <Download aria-hidden="true" strokeWidth={1.5} />
                {exportReport.isPending ? "Exporting…" : "Export"}
              </Button>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-card p-5">
                <dt className="text-sm text-muted-foreground">Total tickets</dt>
                <dd className="mt-2 font-display text-[2rem] leading-none font-bold tabular-nums">
                  {report.data.totalTickets}
                </dd>
              </div>
              <div className="rounded-xl border border-success bg-success/15 p-5">
                <dt className="text-sm text-muted-foreground">Total money</dt>
                <dd className="mt-2 font-display text-[2rem] leading-none font-bold tabular-nums">
                  {formatMoney(report.data.totalMoney)}
                </dd>
              </div>
            </dl>

            {report.data.rows.length === 0 ? (
              <div className="mt-6">
                <EmptyState
                  icon={SearchX}
                  title="No results"
                  description="No tickets match these filters. Try a wider date range or remove a filter."
                />
              </div>
            ) : (
              <>
                <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ticket number</TableHead>
                        <TableHead>Passenger</TableHead>
                        <TableHead>Source</TableHead>
                        <TableHead>Destination</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead>Trip type</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.data.rows.map((row) => (
                        <TableRow key={row.ticketId} className="even:bg-secondary/50">
                          <TableCell className="font-mono tabular-nums">
                            {row.ticketNumber}
                          </TableCell>
                          <TableCell className="max-w-48 truncate">{row.passenger}</TableCell>
                          <TableCell>{row.source}</TableCell>
                          <TableCell>{row.destination}</TableCell>
                          <TableCell className="whitespace-nowrap">
                            {formatIsoDate(row.travelDate)}
                          </TableCell>
                          <TableCell>{row.ticketClass}</TableCell>
                          <TableCell className="whitespace-nowrap">{row.tripType}</TableCell>
                          <TableCell className="text-right font-semibold whitespace-nowrap tabular-nums">
                            {formatMoney(row.totalPrice)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                {report.data.rows.length < report.data.totalTickets ? (
                  <p className="mt-3 text-sm text-muted-foreground">
                    Showing the newest {report.data.rows.length} of {report.data.totalTickets}{" "}
                    tickets. The totals cover all of them; narrow the dates to list the rest.
                  </p>
                ) : null}
              </>
            )}
          </>
        )}
      </section>

      <AlertDialog open={confirmExport} onOpenChange={setConfirmExport}>
        <AlertDialogContent className="rounded-xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Export this report?</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-foreground">
              A CSV file with {report.data?.rows.length ?? 0} tickets will be downloaded, and the
              export is saved in the records.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => exportReport.mutate()}>Export CSV</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
