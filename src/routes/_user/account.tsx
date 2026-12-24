import { createFileRoute, Link } from "@tanstack/react-router";
import { Info } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/config";

export const Route = createFileRoute("/_user/account")({
  head: () => ({
    meta: [{ title: "Account | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: AccountPage,
});

function AccountPage() {
  const { me } = Route.useRouteContext();
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Account" description="Your details and your prepaid balance." />
      <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
        <dl className="space-y-5">
          <div>
            <dt className="text-sm text-muted-foreground">Full name</dt>
            <dd className="mt-0.5 font-semibold break-words">{me.fullName}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">E-mail</dt>
            <dd className="mt-0.5 font-semibold break-all">
              {me.email || "No e-mail on this account"}
            </dd>
          </div>
          <div className="border-t border-border pt-5">
            <dt className="text-sm text-muted-foreground">Balance</dt>
            <dd className="mt-2">
              <span className="inline-flex rounded-full bg-success px-4 py-1.5 font-display text-2xl font-bold tabular-nums text-success-foreground">
                {formatMoney(me.balance)}
              </span>
            </dd>
          </div>
        </dl>
        <p className="mt-6 flex items-start gap-2 rounded-lg bg-secondary p-4 text-sm">
          <Info
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-primary"
            strokeWidth={1.5}
          />
          <span>
            Balance is added by station staff. Pay at the counter and give them the e-mail of this
            account. There is no online payment.
          </span>
        </p>
        <div className="mt-6">
          <Button asChild>
            <Link to="/book">Book ticket</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
