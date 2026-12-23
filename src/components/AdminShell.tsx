import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { UserMenu } from "@/components/AppHeader";
import { Logo } from "@/components/Logo";
import { ADMIN_NAV } from "@/components/nav";
import type { Session } from "@/lib/session";

/** Admin area: navy sidebar on wide screens, a scrolling navy menu bar on small ones. */
export function AdminShell({ session, children }: { session: Session; children: ReactNode }) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:h-screen print:hidden">
        <div className="flex h-16 items-center px-4 md:h-20 md:px-6">
          <Link
            to="/admin"
            className="rounded-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <Logo tone="white" className="h-8" />
          </Link>
        </div>
        <nav
          aria-label="Admin"
          className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible md:px-4"
        >
          {ADMIN_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/admin" }}
              className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors duration-150 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring"
              activeProps={{
                className: "bg-sidebar-primary text-sidebar-primary-foreground",
                "aria-current": "page",
              }}
            >
              <item.icon aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.5} />
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex h-16 items-center justify-between gap-4 border-b border-border bg-card px-4 sm:px-8 print:hidden">
          <span className="rounded-full bg-navy px-3 py-1 text-xs font-semibold text-navy-foreground">
            Admin
          </span>
          <UserMenu session={session} />
        </header>
        <main className="px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
