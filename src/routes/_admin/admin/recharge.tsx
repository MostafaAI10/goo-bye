import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Search, UserRoundX } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/EmptyState";
import { Field } from "@/components/Field";
import { LoadError, Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { rechargeBalance, recentRecharges, searchUsers, type FoundUser } from "@/lib/api";
import { CURRENCY, formatDateTime, formatMoney, MAX_RECHARGE } from "@/lib/config";
import { errorMessage } from "@/lib/messages";
import { parseAmount } from "@/lib/rules";

export const Route = createFileRoute("/_admin/admin/recharge")({
  head: () => ({
    meta: [{ title: "Recharge balance | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: RechargePage,
});

function RechargePage() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [queryError, setQueryError] = useState<string | undefined>();
  const [user, setUser] = useState<FoundUser | null>(null);
  const [amountText, setAmountText] = useState("");
  const [amountError, setAmountError] = useState<string | undefined>();
  const [pending, setPending] = useState<number | null>(null);
  const [done, setDone] = useState<{ amount: number; balanceAfter: number } | null>(null);

  const search = useMutation({ mutationFn: (q: string) => searchUsers(q) });
  const history = useQuery({
    queryKey: ["recharges", user?.userId],
    queryFn: () => recentRecharges(user?.userId ?? ""),
    enabled: user !== null,
  });

  const recharge = useMutation({
    mutationFn: (amount: number) => rechargeBalance(user?.userId ?? "", amount),
    onSuccess: async (result, amount) => {
      setUser((u) => (u ? { ...u, balance: result.balanceAfter } : u));
      setDone({ amount, balanceAfter: result.balanceAfter });
      setAmountText("");
      toast.success("Balance recharged");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["recharges"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }),
      ]);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const onSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!query.trim()) {
      setQueryError("Enter an e-mail or a name to search for.");
      document.getElementById("user-search")?.focus();
      return;
    }
    setQueryError(undefined);
    setUser(null);
    setDone(null);
    search.mutate(query.trim());
  };

  const choose = (found: FoundUser) => {
    setUser(found);
    setDone(null);
    setAmountText("");
    setAmountError(undefined);
    recharge.reset();
  };

  const onAmount = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseAmount(amountText);
    if ("error" in parsed) {
      setAmountError(parsed.error);
      document.getElementById("amount")?.focus();
      return;
    }
    setAmountError(undefined);
    setPending(parsed.amount);
  };

  const who = user ? user.fullName || user.email : "";

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Recharge balance"
        description="Find a passenger, then add the amount they paid at the counter."
      />

      <form
        noValidate
        onSubmit={onSearch}
        className="rounded-xl border border-border bg-card p-5 sm:p-6"
      >
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
          <Field
            id="user-search"
            label="Passenger e-mail or name"
            type="search"
            autoComplete="off"
            maxLength={150}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            error={queryError}
          />
          <Button type="submit" size="lg" className="sm:mt-7" disabled={search.isPending}>
            <Search aria-hidden="true" strokeWidth={1.5} />
            {search.isPending ? "Searching…" : "Search"}
          </Button>
        </div>
      </form>

      <div className="mt-6" aria-live="polite">
        {search.isPending ? (
          <Skeleton className="h-24 rounded-xl" />
        ) : search.isError ? (
          <LoadError
            message={errorMessage(search.error)}
            onRetry={() => search.mutate(query.trim())}
          />
        ) : search.data && !user ? (
          search.data.length === 0 ? (
            <EmptyState
              icon={UserRoundX}
              title="User not found"
              description="No passenger matches this e-mail or name. Check the spelling and search again."
            />
          ) : (
            <>
              <h2 className="text-xl">Choose a passenger</h2>
              <ul className="mt-4 space-y-3">
                {search.data.map((found) => (
                  <li key={found.userId}>
                    <button
                      type="button"
                      onClick={() => choose(found)}
                      className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl border border-border bg-card p-4 text-left transition-colors duration-150 hover:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">
                          {found.fullName || "No name yet"}
                        </span>
                        <span className="block truncate text-sm text-muted-foreground">
                          {found.email}
                        </span>
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatMoney(found.balance)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )
        ) : null}
      </div>

      {user ? (
        <section
          aria-labelledby="passenger-heading"
          className="rounded-xl border border-border bg-card p-5 shadow-raised sm:p-6"
        >
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
            <div className="min-w-0">
              <h2 id="passenger-heading" className="truncate text-xl">
                {user.fullName || "No name yet"}
              </h2>
              <p className="truncate text-muted-foreground">{user.email}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-muted-foreground">Current balance</p>
              <p className="font-display text-2xl font-bold tabular-nums">
                {formatMoney(user.balance)}
              </p>
            </div>
          </div>

          {done ? (
            <Notice tone="success" title="Balance recharged" className="mt-5">
              {formatMoney(done.amount)} was added. New balance:{" "}
              <strong className="tabular-nums">{formatMoney(done.balanceAfter)}</strong>.
            </Notice>
          ) : null}

          <form
            noValidate
            onSubmit={onAmount}
            className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start"
          >
            <Field
              id="amount"
              label={`Amount to add (${CURRENCY})`}
              inputMode="decimal"
              autoComplete="off"
              value={amountText}
              onChange={(e) => setAmountText(e.target.value)}
              error={amountError}
              hint={`A positive amount with up to two decimals, at most ${MAX_RECHARGE.toLocaleString("en-GB")}.`}
            />
            <Button type="submit" size="lg" className="sm:mt-7" disabled={recharge.isPending}>
              {recharge.isPending ? "Saving…" : "Recharge"}
            </Button>
          </form>

          <h3 className="mt-8 text-base font-semibold">Recent recharges</h3>
          {history.isPending ? (
            <Skeleton className="mt-3 h-20 rounded-lg" />
          ) : history.isError ? (
            <div className="mt-3">
              <LoadError
                message={errorMessage(history.error)}
                onRetry={() => void history.refetch()}
              />
            </div>
          ) : history.data.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              No recharges yet for this passenger.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border rounded-lg border border-border">
              {history.data.map((log) => (
                <li
                  key={log.logId}
                  className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 px-4 py-3 text-sm"
                >
                  <span className="text-muted-foreground">
                    {formatDateTime(new Date(log.date))}
                  </span>
                  <span className="text-right tabular-nums">
                    <span className="font-semibold">+{formatMoney(log.amount)}</span>
                    <span className="block text-xs text-muted-foreground">
                      {formatMoney(log.balanceBefore)} to {formatMoney(log.balanceAfter)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      <AlertDialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <AlertDialogContent className="rounded-xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm recharge</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-foreground">
              Add <strong className="tabular-nums">{formatMoney(pending ?? 0)}</strong> to {who}'s
              balance? New balance:{" "}
              <strong className="tabular-nums">
                {formatMoney((user?.balance ?? 0) + (pending ?? 0))}
              </strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pending !== null) recharge.mutate(pending);
                setPending(null);
              }}
            >
              Confirm recharge
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
