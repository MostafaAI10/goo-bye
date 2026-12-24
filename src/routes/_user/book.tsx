import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ArrowRight, CircleCheck, TicketPlus } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { LoadError, Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { StationSelect } from "@/components/StationSelect";
import { TicketCard } from "@/components/TicketCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, bookTicket, listFares, listStations, type Ticket } from "@/lib/api";
import { formatIsoDate, formatMoney, todayIso } from "@/lib/config";
import { errorMessage } from "@/lib/messages";
import { missingAmount, totalPrice, type TicketClass, type TripType } from "@/lib/rules";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_user/book")({
  head: () => ({
    meta: [{ title: "Book ticket | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: BookPage,
});

const TRIP_TYPES: TripType[] = ["One Way", "Return"];
const CLASSES: { value: TicketClass; text: string }[] = [
  { value: "Second", text: "Standard seating at the lowest fare." },
  { value: "First", text: "More room and a quieter carriage." },
];

const choice =
  "relative flex cursor-pointer rounded-lg border border-input bg-card transition-colors duration-150 has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:ring-2 has-focus-visible:ring-ring";

function BookPage() {
  const { me } = Route.useRouteContext();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [source, setSource] = useState<number | null>(null);
  const [destination, setDestination] = useState<number | null>(null);
  const [tripType, setTripType] = useState<TripType>("One Way");
  const [ticketClass, setTicketClass] = useState<TicketClass>("Second");
  const [booked, setBooked] = useState<{ ticket: Ticket; balance: number } | null>(null);
  const requestId = useRef<string | null>(null);

  const data = useQuery({
    queryKey: ["stations-and-fares"],
    queryFn: async () => {
      const [stations, fares] = await Promise.all([listStations(), listFares()]);
      return { stations, fares };
    },
  });

  // A station can be booked once fares exist for it.
  const stations = useMemo(() => {
    if (!data.data) return [];
    const withFares = new Set<number>();
    for (const fare of data.data.fares) {
      withFares.add(fare.sourceStationId);
      withFares.add(fare.destinationStationId);
    }
    return data.data.stations.filter((s) => withFares.has(s.stationId));
  }, [data.data]);

  const sameStation = source !== null && source === destination;
  const fare =
    source !== null && destination !== null && !sameStation
      ? data.data?.fares.find(
          (f) =>
            f.sourceStationId === source &&
            f.destinationStationId === destination &&
            f.ticketClass === ticketClass,
        )
      : undefined;
  const total = fare ? totalPrice(fare.price, tripType) : null;
  const missing = total === null ? 0 : missingAmount(total, me.balance);
  const ready = source !== null && destination !== null && !sameStation;
  const nameOf = (id: number | null) => stations.find((s) => s.stationId === id)?.name ?? "";

  const change =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      requestId.current = null;
      booking.reset();
      setter(value);
    };

  const booking = useMutation({
    mutationFn: () => {
      if (source === null || destination === null) throw new ApiError("invalid_input");
      requestId.current ??= crypto.randomUUID();
      return bookTicket({
        source,
        destination,
        tripType,
        ticketClass,
        requestId: requestId.current,
      });
    },
    onSuccess: async (result) => {
      requestId.current = null;
      setBooked(result);
      toast.success("Ticket booked");
      await Promise.all([
        router.invalidate(),
        queryClient.invalidateQueries({ queryKey: ["my-tickets"] }),
      ]);
    },
    onError: async (error) => {
      toast.error(errorMessage(error));
      if (error instanceof ApiError && error.code === "low_balance") await router.invalidate();
    },
  });

  const reset = () => {
    requestId.current = null;
    booking.reset();
    setSource(null);
    setDestination(null);
    setTripType("One Way");
    setTicketClass("Second");
    setBooked(null);
  };

  if (booked) {
    return (
      <div className="mx-auto max-w-2xl">
        <Notice tone="success" title="Booking confirmed" className="mb-6">
          <p>
            {formatMoney(booked.ticket.totalPrice)} was taken from your balance. Your new balance is{" "}
            <strong className="tabular-nums">{formatMoney(booked.balance)}</strong>.
          </p>
        </Notice>
        <TicketCard
          ticket={booked.ticket}
          actions={
            <>
              <Button asChild>
                <Link to="/tickets">View my tickets</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/tickets/$id/receipt" params={{ id: String(booked.ticket.ticketId) }}>
                  Print receipt
                </Link>
              </Button>
              <Button variant="ghost" onClick={reset}>
                Book another ticket
              </Button>
            </>
          }
        />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Book ticket"
        description="Choose your stations, trip type and class. You'll see the price before you pay."
      />

      {data.isPending ? (
        <div
          className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
          aria-busy="true"
          aria-label="Loading stations"
        >
          <Skeleton className="h-96 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      ) : data.isError ? (
        <LoadError message={errorMessage(data.error)} onRetry={() => void data.refetch()} />
      ) : stations.length < 2 ? (
        <Notice tone="info" title="No stations to book yet">
          Stations appear here once fares are set for them. Please check again later.
        </Notice>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <form
            className="space-y-8 rounded-xl border border-border bg-card p-5 sm:p-8"
            onSubmit={(e) => e.preventDefault()}
          >
            <fieldset className="space-y-5">
              <legend className="mb-4 font-display text-xl font-bold">1. Stations</legend>
              <div className="grid gap-5 sm:grid-cols-2">
                <StationSelect
                  id="source"
                  label="Source station"
                  stations={stations}
                  value={source}
                  onChange={change(setSource)}
                />
                <StationSelect
                  id="destination"
                  label="Destination station"
                  stations={stations}
                  value={destination}
                  onChange={change(setDestination)}
                  error={sameStation ? "Please choose two different stations." : undefined}
                />
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-4 font-display text-xl font-bold">2. Trip type</legend>
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
                {TRIP_TYPES.map((value) => (
                  <label
                    key={value}
                    className="flex cursor-pointer items-center justify-center rounded-lg px-4 py-3 text-sm font-semibold transition-colors duration-150 has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2"
                  >
                    <input
                      type="radio"
                      name="tripType"
                      value={value}
                      checked={tripType === value}
                      onChange={() => change(setTripType)(value)}
                      className="sr-only"
                    />
                    {value}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-4 font-display text-xl font-bold">3. Class</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                {CLASSES.map((item) => (
                  <label key={item.value} className={cn(choice, "flex-col gap-1 p-4")}>
                    <input
                      type="radio"
                      name="ticketClass"
                      value={item.value}
                      checked={ticketClass === item.value}
                      onChange={() => change(setTicketClass)(item.value)}
                      className="sr-only"
                    />
                    <span className="flex items-center justify-between font-semibold">
                      {item.value} class
                      {ticketClass === item.value ? (
                        <CircleCheck
                          aria-hidden="true"
                          className="size-5 text-primary"
                          strokeWidth={1.5}
                        />
                      ) : null}
                    </span>
                    <span className="text-sm text-muted-foreground">{item.text}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </form>

          <section
            aria-labelledby="summary-heading"
            aria-live="polite"
            className="rounded-xl border border-border bg-card p-5 shadow-raised sm:p-8 lg:sticky lg:top-24"
          >
            <h2 id="summary-heading" className="text-xl">
              Trip summary
            </h2>
            {!ready ? (
              <div className="mt-6 flex flex-col items-center py-6 text-center text-muted-foreground">
                <TicketPlus aria-hidden="true" className="size-10 text-primary" strokeWidth={1.5} />
                <p className="mt-3">
                  {sameStation
                    ? "Please choose two different stations to see the price."
                    : "Choose a source and a destination station to see the price."}
                </p>
              </div>
            ) : (
              <>
                <p className="mt-4 flex flex-wrap items-center gap-2 font-display text-xl font-bold">
                  {nameOf(source)}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-5 text-primary"
                    strokeWidth={1.5}
                  />
                  <span className="sr-only">to</span>
                  {nameOf(destination)}
                </p>
                <dl className="mt-5 space-y-3 text-sm">
                  {[
                    ["Trip type", tripType],
                    ["Class", `${ticketClass} class`],
                    ["Travel date", formatIsoDate(todayIso())],
                    ["Your balance", formatMoney(me.balance)],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between gap-4">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="font-semibold tabular-nums">{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-5 flex items-end justify-between gap-4 border-t border-dashed border-input pt-5">
                  <span className="font-semibold">Total price</span>
                  <span className="font-display text-[2rem] leading-none font-bold tabular-nums">
                    {total === null ? "–" : formatMoney(total)}
                  </span>
                </div>

                {total === null ? (
                  <Notice tone="warning" className="mt-5">
                    No fare is set for this route and class yet. Choose another route.
                  </Notice>
                ) : missing > 0 ? (
                  <Notice tone="warning" title="Low balance" className="mt-5">
                    You need <strong className="tabular-nums">{formatMoney(missing)}</strong> more
                    to book this ticket. Ask station staff to top up your balance. Nothing was
                    charged.
                  </Notice>
                ) : null}

                <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col">
                  <Button
                    size="lg"
                    className="flex-1"
                    disabled={total === null || missing > 0 || booking.isPending}
                    onClick={() => booking.mutate()}
                  >
                    {booking.isPending ? "Booking…" : "Confirm booking"}
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="flex-1"
                    disabled={booking.isPending}
                    onClick={reset}
                  >
                    Decline
                  </Button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
