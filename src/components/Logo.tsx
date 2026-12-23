import { cn } from "@/lib/utils";

interface LogoProps {
  /** "blue" on light backgrounds, "white" on navy. */
  tone?: "blue" | "white";
  markOnly?: boolean;
  className?: string;
}

/** The supplied Goo bye logo, used as is. */
export function Logo({ tone = "blue", markOnly = false, className }: LogoProps) {
  return markOnly ? (
    <img
      src={`/brand/goo-bye-mark-${tone}.png`}
      alt="Goo bye"
      width={256}
      height={256}
      className={cn("h-10 w-10", className)}
    />
  ) : (
    <img
      src={`/brand/goo-bye-logo-${tone}.png`}
      alt="Goo bye"
      width={800}
      height={282}
      className={cn("h-9 w-auto", className)}
    />
  );
}
