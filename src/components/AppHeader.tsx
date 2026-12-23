import { Link } from "@tanstack/react-router";
import { ChevronDown, LogOut } from "lucide-react";

import { Logo } from "@/components/Logo";
import { USER_NAV } from "@/components/nav";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatMoney } from "@/lib/config";
import type { Session } from "@/lib/session";

const navLink =
  "rounded-lg px-3 py-2 text-sm font-semibold text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function BalancePill({ balance }: { balance: number }) {
  return (
    <span className="inline-flex items-center rounded-full bg-success px-3 py-1 text-sm font-semibold tabular-nums text-success-foreground">
      <span className="sr-only">Current balance: </span>
      {formatMoney(balance)}
    </span>
  );
}

export function UserMenu({ session }: { session: Session }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="max-w-40">
          <span className="truncate">{session.fullName}</span>
          <ChevronDown aria-hidden="true" strokeWidth={1.5} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate">{session.fullName}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <LogOut aria-hidden="true" strokeWidth={1.5} />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Top bar for visitors and passengers. Admins get the sidebar layout instead. */
export function AppHeader({ session }: { session: Session }) {
  const isUser = session.role === "user";
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-sm print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/"
            className="shrink-0 rounded-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Logo markOnly className="sm:hidden" />
            <Logo className="hidden sm:block" />
          </Link>

          {isUser ? (
            <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
              {USER_NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={navLink}
                  activeProps={{ className: "bg-primary/10 text-primary", "aria-current": "page" }}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          ) : null}

          {isUser ? (
            <div className="flex min-w-0 items-center gap-2">
              <BalancePill balance={session.balance} />
              <UserMenu session={session} />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost">
                <Link to="/login">Log in</Link>
              </Button>
              <Button asChild>
                <Link to="/register">Get started</Link>
              </Button>
            </div>
          )}
        </div>
      </header>

      {isUser ? (
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-border bg-card md:hidden print:hidden"
        >
          {USER_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex flex-col items-center gap-1 px-2 py-2.5 text-xs font-semibold text-muted-foreground transition-colors duration-150 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              activeProps={{ className: "text-primary", "aria-current": "page" }}
            >
              <item.icon aria-hidden="true" className="size-5" strokeWidth={1.5} />
              {item.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </>
  );
}
