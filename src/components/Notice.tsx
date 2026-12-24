import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TONES = {
  info: { icon: Info, box: "border-input bg-secondary", iconColor: "text-primary" },
  success: { icon: CircleCheck, box: "border-success bg-success/15", iconColor: "text-foreground" },
  warning: {
    icon: TriangleAlert,
    box: "border-warning bg-warning/15",
    iconColor: "text-foreground",
  },
  error: {
    icon: CircleAlert,
    box: "border-destructive bg-destructive/10",
    iconColor: "text-destructive",
  },
} as const;

/** Inline message with an icon and a label, so the meaning never depends on colour alone. */
export function Notice({
  tone,
  title,
  children,
  className,
}: {
  tone: keyof typeof TONES;
  title?: string;
  children?: ReactNode;
  className?: string;
}) {
  const { icon: Icon, box, iconColor } = TONES[tone];
  return (
    <div
      role={tone === "error" || tone === "warning" ? "alert" : "status"}
      className={cn("flex items-start gap-3 rounded-xl border p-4 text-sm", box, className)}
    >
      <Icon
        aria-hidden="true"
        className={cn("mt-0.5 size-5 shrink-0", iconColor)}
        strokeWidth={1.5}
      />
      <div className="min-w-0">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className={title ? "mt-1" : undefined}>{children}</div> : null}
      </div>
    </div>
  );
}

/** Shown where data failed to load, with a way to try again. */
export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Notice tone="error" title="This didn't load">
      <p>{message}</p>
      <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
        Try again
      </Button>
    </Notice>
  );
}
