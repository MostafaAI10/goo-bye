import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

import { StatusBadge } from "@/components/StatusBadge";
import type { Ticket } from "@/lib/api";
import { formatIsoDate, formatMoney } from "@/lib/config";
import { cn } from "@/lib/utils";

const pill = "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold";

export function ClassBadge({ ticketClass }: { ticketClass: Ticket["ticketClass"] }) {
  return (
    <span
      className={cn(
        pill,
        ticketClass === "First"
          ? "bg-navy text-navy-foreground"
          : "border border-primary text-primary",
      )}
    >
      {ticketClass} class
    </span>
  );
}

/** Boarding-pass ticket, used in the list, the booking result and the receipt. */
export function TicketCard({
  ticket,
  actions,
  notchClassName = "bg-background",
}: {
  ticket: Ticket;
  actions?: ReactNode;
  /** Colour of the two notches: the colour of the surface behind the card. */
  notchClassName?: string;
}) {
  return (
    <article
      aria-label={`Ticket ${ticket.ticketNumber}, ${ticket.source} to ${ticket.destination}`}
      className="relative overflow-hidden rounded-xl border border-border bg-card p-5 shadow-raised sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <ClassBadge ticketClass={ticket.ticketClass} />
        <span className={cn(pill, "bg-secondary text-foreground")}>{ticket.tripType}</span>
        <StatusBadge status={ticket.status} className="ml-auto" />
      </div>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">From</p>
          <p className="truncate font-display text-xl font-bold sm:text-2xl">{ticket.source}</p>
          <p className="text-sm text-muted-foreground">{ticket.sourceCode}</p>
        </div>
        <div aria-hidden="true" className="flex items-center gap-1 text-primary">
          <span className="size-2 rounded-full bg-primary" />
          <span className="h-0.5 w-6 bg-primary/40 sm:w-12" />
          <ArrowRight className="size-4" strokeWidth={1.5} />
        </div>
        <div className="min-w-0 text-right">
          <p className="text-xs font-medium text-muted-foreground">To</p>
          <p className="truncate font-display text-xl font-bold sm:text-2xl">
            {ticket.destination}
          </p>
          <p className="text-sm text-muted-foreground">{ticket.destinationCode}</p>
        </div>
      </div>

      <div className="relative my-5 border-t border-dashed border-input">
        <span
          aria-hidden="true"
          className={cn(
            "absolute -left-8 -top-3 size-6 rounded-full border border-border sm:-left-9",
            notchClassName,
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            "absolute -right-8 -top-3 size-6 rounded-full border border-border sm:-right-9",
            notchClassName,
          )}
        />
      </div>

      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="col-span-2 sm:col-span-1">
          <dt className="text-xs font-medium text-muted-foreground">Ticket number</dt>
          <dd className="font-mono text-sm font-semibold tabular-nums break-all">
            {ticket.ticketNumber}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Travel date</dt>
          <dd className="font-semibold">{formatIsoDate(ticket.travelDate)}</dd>
        </div>
        <div className="text-right sm:text-left">
          <dt className="text-xs font-medium text-muted-foreground">Price</dt>
          <dd className="font-display text-xl font-bold tabular-nums">
            {formatMoney(ticket.totalPrice)}
          </dd>
        </div>
      </dl>

      {actions ? <div className="mt-5 flex flex-wrap gap-3 print:hidden">{actions}</div> : null}
    </article>
  );
}
