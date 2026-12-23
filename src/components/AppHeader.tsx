import { ManageAccountButton, SignOutButton } from "@lovable.dev/lovable-auth-js";
import { Link, useRouter } from "@tanstack/react-router";
import { ChevronDown, LogOut, Settings } from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/Logo";
import { USER_NAV } from "@/components/nav";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { lovable } from "@/integrations/lovable-client";
import { formatMoney } from "@/lib/config";
import { displayName, type Me } from "@/lib/session";

const navLink =
  "rounded-lg px-3 py-2 text-sm font-semibold text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function BalancePill({ balance }: { balance: number }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-success px-3 py-1 text-sm font-semibold tabular-nums text-success-foreground">
      <span className="sr-only">Current balance: </span>
      {formatMoney(balance)}
    </span>
  );
}

export function UserMenu({ me }: { me: Me }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="max-w-44 min-w-0">
          <span className="truncate">{displayName(me)}</span>
          <ChevronDown aria-hidden="true" strokeWidth={1.5} />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 rounded-xl p-3">
        <p className="truncate px-2 text-sm font-semibold">{displayName(me)}</p>
        {me.fullName && me.email ? (
          <p className="truncate px-2 text-sm text-muted-foreground">{me.email}</p>
        ) : null}
        <div className="mt-3 flex flex-col gap-1 border-t border-border pt-3">
          <ManageAccountButton
            client={lovable.auth}
            locale="en"
            onError={(e) => setError(e.message)}
          >
            <Button variant="ghost" size="sm" className="w-full justify-start">
              <Settings aria-hidden="true" strokeWidth={1.5} />
              Manage account
            </Button>
          </ManageAccountButton>
          <SignOutButton
            client={lovable.auth}
            callbackURL="/"
            onSignedOut={() => {
              void router.invalidate();
            }}
            onError={(e) => setError(e.message)}
          >
            <Button variant="ghost" size="sm" className="w-full justify-start">
              <LogOut aria-hidden="true" strokeWidth={1.5} />
              Log out
            </Button>
          </SignOutButton>
          {error ? (
            <p role="alert" className="px-2 text-sm text-destructive">
              {error}
            </p>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** Top bar for visitors and passengers. Admins get the sidebar layout instead. */
export function AppHeader({ me }: { me: Me | null }) {
  const isUser = me?.role === "user";
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-sm print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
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

          {me ? (
            <div className="flex min-w-0 items-center gap-2">
              {isUser ? (
                <BalancePill balance={me.balance} />
              ) : (
                <Button asChild size="sm">
                  <Link to="/admin">Admin dashboard</Link>
                </Button>
              )}
              <UserMenu me={me} />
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
