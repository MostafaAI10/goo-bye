import { CircleAlert } from "lucide-react";
import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  hint?: string | undefined;
  error?: string | undefined;
  /** Extra control shown inside the field, on the right (for example show/hide password). */
  trailing?: ReactNode;
}

/** Labelled input with an inline error that is announced and never shown by colour alone. */
export const Field = forwardRef<HTMLInputElement, FieldProps>(
  ({ id, label, hint, error, trailing, className, ...props }, ref) => {
    const describedBy =
      [error ? `${id}-error` : null, hint && !error ? `${id}-hint` : null]
        .filter(Boolean)
        .join(" ") || undefined;
    return (
      <div className="space-y-2">
        <Label htmlFor={id} className="text-sm font-semibold text-foreground">
          {label}
        </Label>
        <div className="relative">
          <Input
            ref={ref}
            id={id}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              "h-12 rounded-lg border-input bg-card px-4 text-base shadow-none transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring md:text-base",
              trailing && "pr-12",
              error &&
                "border-destructive focus-visible:border-destructive focus-visible:ring-destructive",
              className,
            )}
            {...props}
          />
          {trailing ? (
            <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>
          ) : null}
        </div>
        {error ? (
          <p
            id={`${id}-error`}
            className="flex items-start gap-1.5 text-sm font-medium text-destructive"
          >
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
            <span>{error}</span>
          </p>
        ) : null}
        {hint && !error ? (
          <p id={`${id}-hint`} className="text-sm text-muted-foreground">
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);
Field.displayName = "Field";
