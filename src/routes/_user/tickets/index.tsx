import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Ticket as TicketIcon } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { LoadError } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { TicketCard } from "@/components/TicketCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { myTickets } from "@/lib/api";
import { errorMessage } from "@/lib/messages";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_user/tickets/")({
  validateSearch: (search: Record<string, unknown>): { status?: string } => {
    const status = search["status"];
    return typeof status === "string" && status ? { status } : {};
  },
  head: () => ({
    meta: [{ title: "My tickets | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: TicketsPage,
});

const FILTERS = [
  { key: "all", label: "All" },
  { key: "valid", label: "Valid" },
  { key: "expired", label: "Expired" },
] as const;

function TicketsPage() {
  const search = Route.useSearch();
  const active = search.status === "valid" || search.status === "expired" ? search.status : "all";
  const tickets = useQuery({ queryKey: ["my-tickets"], queryFn: myTickets });

  const shown = (tickets.data ?? []).filter(
    (t) => active === "all" || t.status.toLowerCase() === active,
  );

  return (
    <>
      <PageHeader
        title="My tickets"
        description="Every ticket you booked, newest first."
        action={
          <Button asChild>
            <Link to="/book">Book ticket</Link>
          </Button>
        }
      />

      {tickets.isPending ? (
        <div className="grid gap-6 md:grid-cols-2" aria-busy="true" aria-label="Loading tickets">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      ) : tickets.isError ? (
        <LoadError message={errorMessage(tickets.error)} onRetry={() => void tickets.refetch()} />
      ) : tickets.data.length === 0 ? (
        <EmptyState
          icon={TicketIcon}
          title="No tickets yet"
          description="When you book a ticket it appears here, ready to print."
          action={
            <Button asChild>
              <Link to="/book">Book your first ticket</Link>
            </Button>
          }
        />
      ) : (
        <>
          <nav aria-label="Filter tickets by status" className="mb-6 flex flex-wrap gap-2">
            {FILTERS.map((filter) => (
              <Link
                key={filter.key}
                to="/tickets"
                search={filter.key === "all" ? {} : { status: filter.key }}
                aria-current={active === filter.key ? "true" : undefined}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  active === filter.key
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-card text-foreground hover:bg-secondary",
                )}
              >
                {filter.label}
              </Link>
            ))}
          </nav>
          {shown.length === 0 ? (
            <EmptyState
              icon={TicketIcon}
              title={`No ${active} tickets`}
              description="Try another filter to see the rest of your tickets."
              action={
                <Button asChild variant="outline">
                  <Link to="/tickets">Show all tickets</Link>
                </Button>
              }
            />
          ) : (
            <ul className="grid gap-6 md:grid-cols-2">
              {shown.map((ticket) => (
                <li key={ticket.ticketId}>
                  <TicketCard
                    ticket={ticket}
                    actions={
                      ticket.status === "Valid" ? (
                        <Button asChild variant="outline" size="sm">
                          <Link to="/tickets/$id/receipt" params={{ id: String(ticket.ticketId) }}>
                            Print receipt
                          </Link>
                        </Button>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          Receipts can't be printed for expired tickets.
                        </p>
                      )
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
