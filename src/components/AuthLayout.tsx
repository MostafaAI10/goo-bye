import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Logo } from "@/components/Logo";
import { RouteLines } from "@/components/RouteLines";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

/** Shared frame for Register, Log in and Welcome: navy brand panel beside the form card. */
export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="relative hidden overflow-hidden bg-navy p-12 text-navy-foreground lg:flex lg:flex-col lg:justify-between">
        <RouteLines />
        <Link
          to="/"
          className="relative self-start rounded-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Logo tone="white" className="h-11" />
        </Link>
        <div className="relative">
          <p className="font-display text-3xl font-bold tracking-tight">
            Choose stations. Confirm price. Print receipt.
          </p>
          <p className="mt-4 max-w-sm text-navy-foreground/75">
            Your ticket is paid from your prepaid balance, topped up by station staff.
          </p>
        </div>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-10 sm:px-6">
        <Link
          to="/"
          className="mb-8 rounded-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          <Logo className="h-10" />
        </Link>
        <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-raised sm:p-8">
          <h1 className="text-2xl sm:text-3xl">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
        {footer ? <p className="mt-6 text-center text-muted-foreground">{footer}</p> : null}
      </main>
    </div>
  );
}

export const authLink =
  "rounded-sm font-semibold text-primary underline underline-offset-4 hover:no-underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";
