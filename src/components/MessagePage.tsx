import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Logo } from "@/components/Logo";
import { RouteLines } from "@/components/RouteLines";
import { Button } from "@/components/ui/button";

interface MessagePageProps {
  code?: string;
  title: string;
  description: string;
  actions?: ReactNode;
}

/** Full-page brand message, used for 404 and "Not allowed". */
export function MessagePage({ code, title, description, actions }: MessagePageProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy px-4 py-16 text-navy-foreground">
      <RouteLines />
      <div className="relative max-w-md text-center">
        <Link
          to="/"
          className="inline-block rounded-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Logo tone="white" className="mx-auto h-10" />
        </Link>
        {code ? (
          <p className="mt-10 font-display text-5xl font-bold tabular-nums text-success">{code}</p>
        ) : null}
        <h1 className={code ? "mt-4 text-3xl" : "mt-10 text-3xl"}>{title}</h1>
        <p className="mt-3 text-navy-foreground/80">{description}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {actions ?? (
            <Button asChild>
              <Link to="/">Back to home</Link>
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}
