import { cn } from "@/lib/utils";

export type TicketStatus = "Valid" | "Expired";

/** Valid = green with navy text, Expired = gray. The word carries the meaning, not the colour. */
export function StatusBadge({ status, className }: { status: TicketStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
        status === "Valid"
          ? "bg-success text-success-foreground"
          : "bg-secondary text-muted-foreground",
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
