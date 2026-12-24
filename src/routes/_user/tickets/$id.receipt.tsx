import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, Printer, TicketX } from "lucide-react";
import { useState } from "react";
import { flushSync } from "react-dom";
import { toast } from "sonner";

import { EmptyState } from "@/components/EmptyState";
import { Logo } from "@/components/Logo";
import { LoadError, Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { myTickets, recordReceipt, type Ticket } from "@/lib/api";
import { formatDateTime, formatIsoDate, formatMoney } from "@/lib/config";
import { errorMessage } from "@/lib/messages";
import { buildReceiptPdf, receiptRows } from "@/lib/receipt-pdf";
import { downloadBlob } from "@/lib/download";

export const Route = createFileRoute("/_user/tickets/$id/receipt")({
  head: () => ({
    meta: [{ title: "Receipt | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: ReceiptPage,
});

const backLink = (
  <Button asChild variant="outline">
    <Link to="/tickets">Back to my tickets</Link>
  </Button>
);

function ReceiptPage() {
  const { id } = Route.useParams();
  const ticketId = /^\d+$/.test(id) ? Number(id) : null;
  // The list only ever holds the signed-in passenger's own tickets (SEC-5).
  const tickets = useQuery({ queryKey: ["my-tickets"], queryFn: myTickets });

  if (tickets.isPending) {
    return (
      <div className="mx-auto max-w-2xl" aria-busy="true" aria-label="Loading receipt">
        <Skeleton className="h-[32rem] rounded-xl" />
      </div>
    );
  }
  if (tickets.isError) {
    return (
      <LoadError message={errorMessage(tickets.error)} onRetry={() => void tickets.refetch()} />
    );
  }
  const ticket = tickets.data.find((t) => t.ticketId === ticketId);
  if (!ticket) {
    return (
      <EmptyState
        icon={TicketX}
        title="Ticket not found"
        description="We couldn't find this ticket in your account."
        action={backLink}
      />
    );
  }
  if (ticket.status === "Expired") {
    return (
      <EmptyState
        icon={TicketX}
        title="Ticket expired"
        description={`This ticket was valid on ${formatIsoDate(ticket.travelDate)} only, so its receipt can no longer be printed.`}
        action={backLink}
      />
    );
  }
  return <Receipt ticket={ticket} onExpired={() => void tickets.refetch()} />;
}

function Receipt({ ticket, onExpired }: { ticket: Ticket; onExpired: () => void }) {
  const [issuedAt, setIssuedAt] = useState(() => new Date());

  // Every print or download is recorded first; an expired ticket is refused by the database.
  const issue = useMutation({
    mutationFn: async (kind: "print" | "pdf") => {
      const receipt = await recordReceipt(ticket.ticketId);
      const at = new Date(receipt.printedAt);
      if (kind === "pdf") {
        const blob = await buildReceiptPdf(ticket, at);
        return { kind, at, blob, fileName: receipt.fileName };
      }
      return { kind, at, blob: null, fileName: receipt.fileName };
    },
    onSuccess: (result) => {
      flushSync(() => setIssuedAt(result.at));
      if (result.blob) {
        downloadBlob(result.blob, result.fileName);
        toast.success("Receipt downloaded");
      } else {
        window.print();
      }
    },
    onError: (error) => {
      toast.error(errorMessage(error));
      onExpired();
    },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <div className="print:hidden">
        <PageHeader
          title="Receipt"
          description="Print this receipt or save it as a PDF file."
          action={backLink}
        />
        {issue.isError ? (
          <Notice tone="error" title="The receipt wasn't issued" className="mb-6">
            {errorMessage(issue.error)}
          </Notice>
        ) : null}
      </div>

      <article className="rounded-xl border border-border bg-card p-6 shadow-raised sm:p-10 print:border-0 print:p-0 print:shadow-none">
        <header className="flex items-start justify-between gap-4 border-b border-border pb-6">
          <Logo className="h-10" />
          <div className="text-right">
            <p className="font-display text-xl font-bold">Ticket receipt</p>
            <StatusBadge status={ticket.status} className="mt-2" />
          </div>
        </header>

        <div className="mt-6">
          <p className="text-xs font-medium text-muted-foreground">Ticket number</p>
          <p className="font-mono text-2xl font-semibold tabular-nums break-all">
            {ticket.ticketNumber}
          </p>
        </div>

        <dl className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {receiptRows(ticket, issuedAt).map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 font-semibold break-words">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex items-end justify-between gap-4 border-t border-dashed border-input pt-6">
          <span className="font-semibold">Total price</span>
          <span className="font-display text-[2rem] leading-none font-bold tabular-nums">
            {formatMoney(ticket.totalPrice)}
          </span>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          Paid from prepaid balance. Valid on {formatIsoDate(ticket.travelDate)} only. Issued{" "}
          {formatDateTime(issuedAt)}.
        </p>
      </article>

      <div className="mt-6 flex flex-wrap gap-3 print:hidden">
        <Button size="lg" disabled={issue.isPending} onClick={() => issue.mutate("print")}>
          <Printer aria-hidden="true" strokeWidth={1.5} />
          Print
        </Button>
        <Button
          size="lg"
          variant="outline"
          disabled={issue.isPending}
          onClick={() => issue.mutate("pdf")}
        >
          <Download aria-hidden="true" strokeWidth={1.5} />
          Download PDF
        </Button>
      </div>
    </div>
  );
}
