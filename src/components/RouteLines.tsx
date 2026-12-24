import { cn } from "@/lib/utils";

/** Subtle network/route lines for navy sections. Decorative only. */
export function RouteLines({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 600"
      preserveAspectRatio="xMidYMid slice"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
      fill="none"
    >
      <g className="stroke-primary/25" strokeWidth="1.5">
        <path d="M-20 120 H260 L380 240 H760 L880 120 H1220" />
        <path d="M-20 420 H180 L300 300 H620 L760 440 H1220" />
        <path d="M380 240 V600" />
        <path d="M880 120 L980 20" />
      </g>
      <g
        className="stroke-success/30"
        strokeWidth="1.5"
        strokeDasharray="2 10"
        strokeLinecap="round"
      >
        <path d="M-20 520 H420 L520 420 H900 L1000 520 H1220" />
      </g>
      <g className="fill-primary/40">
        <circle cx="260" cy="120" r="5" />
        <circle cx="760" cy="240" r="5" />
        <circle cx="300" cy="300" r="5" />
        <circle cx="620" cy="300" r="5" />
      </g>
      <g className="fill-success/50">
        <circle cx="880" cy="120" r="5" />
        <circle cx="380" cy="240" r="5" />
        <circle cx="760" cy="440" r="5" />
      </g>
    </svg>
  );
}
