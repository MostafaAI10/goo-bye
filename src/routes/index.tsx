import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  MapPinned,
  Printer,
  ReceiptText,
  Repeat,
  ShieldCheck,
  Wallet,
} from "lucide-react";

import { AppHeader } from "@/components/AppHeader";
import { RouteLines } from "@/components/RouteLines";
import { SiteFooter } from "@/components/SiteFooter";
import { TrainShowcase } from "@/components/TrainShowcase";
import { Button } from "@/components/ui/button";

const DESCRIPTION =
  "Book your local train ticket in under a minute: choose your stations, confirm the price and print your receipt.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Goo bye | Book local train tickets online" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Goo bye | Book local train tickets online" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const STEPS = [
  {
    icon: MapPinned,
    title: "Choose stations",
    text: "Pick where you start and where you get off, One Way or Return, First or Second class.",
  },
  {
    icon: ReceiptText,
    title: "Confirm price",
    text: "See the total before you pay. It is taken from your prepaid balance only when you confirm.",
  },
  {
    icon: Printer,
    title: "Print receipt",
    text: "Open your ticket any time and print or save its receipt.",
  },
];

const FEATURES = [
  {
    icon: Wallet,
    title: "Prepaid balance",
    text: "No card needed online. Station staff add money to your balance.",
  },
  {
    icon: Repeat,
    title: "One Way or Return",
    text: "Travel in First or Second class, with the price shown up front.",
  },
  {
    icon: ReceiptText,
    title: "All your tickets",
    text: "Every ticket you book is kept in one list, newest first.",
  },
  {
    icon: ShieldCheck,
    title: "Protected account",
    text: "You sign in on a secure step, and passengers only see their own tickets.",
  },
];

function HeroTicket() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-sm">
      <div className="rounded-xl bg-card p-6 text-card-foreground shadow-raised">
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-primary px-3 py-1 text-xs font-semibold text-primary">
            Second class
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success px-3 py-1 text-xs font-semibold text-success-foreground">
            <span className="size-1.5 rounded-full bg-current" />
            Valid
          </span>
        </div>
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground">From</p>
            <p className="font-display text-xl font-bold">Central</p>
          </div>
          <div className="flex items-center gap-1 text-primary">
            <span className="size-2 rounded-full bg-primary" />
            <span className="h-0.5 w-10 bg-primary/40" />
            <ArrowRight className="size-4" strokeWidth={1.5} />
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-muted-foreground">To</p>
            <p className="font-display text-xl font-bold">Riverside</p>
          </div>
        </div>
        <div className="relative my-6 border-t border-dashed border-input">
          <span className="absolute -left-9 -top-3 size-6 rounded-full bg-navy" />
          <span className="absolute -right-9 -top-3 size-6 rounded-full bg-navy" />
        </div>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Trip</p>
            <p className="font-semibold">One Way</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-muted-foreground">Receipt</p>
            <p className="flex items-center gap-1.5 font-semibold">
              <Printer className="size-4 text-primary" strokeWidth={1.5} />
              Ready to print
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Index() {
  const { me } = Route.useRouteContext();
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader me={me} />

      <main className="flex-1">
        <section className="relative overflow-hidden bg-navy text-navy-foreground">
          <RouteLines />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6 lg:py-16">
            <div>
              <p className="inline-flex rounded-full bg-success px-3 py-1 text-sm font-semibold text-success-foreground">
                Local train tickets, online
              </p>
              <h1 className="mt-6 text-[2rem] leading-tight sm:text-5xl sm:leading-[1.1]">
                Book your local train ticket in under a minute.
              </h1>
              <p className="mt-6 max-w-xl text-xl text-navy-foreground/80">
                Choose your stations, see the price and pay from your prepaid balance. Skip the
                queue at the counter.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                {me ? (
                  <Button asChild size="lg">
                    <Link to="/start">
                      {me.role === "admin" ? "Open admin dashboard" : "Book a ticket"}
                      <ArrowRight aria-hidden="true" strokeWidth={1.5} />
                    </Link>
                  </Button>
                ) : (
                  <>
                    <Button asChild size="lg">
                      <Link to="/register">
                        Get started
                        <ArrowRight aria-hidden="true" strokeWidth={1.5} />
                      </Link>
                    </Button>
                    <Button asChild size="lg" variant="on-dark">
                      <Link to="/login">Log in</Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
            <TrainShowcase fallback={<HeroTicket />} />
          </div>
        </section>

        <section aria-labelledby="how-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 id="how-heading" className="text-2xl sm:text-[2rem]">
            How it works
          </h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="reveal rounded-xl border border-border bg-card p-6 transition-[translate,box-shadow] duration-200 hover:shadow-raised motion-safe:hover:-translate-y-1"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary font-display font-bold tabular-nums text-primary-foreground">
                    {index + 1}
                  </span>
                  <step.icon aria-hidden="true" className="size-6 text-primary" strokeWidth={1.5} />
                </div>
                <h3 className="mt-4 text-xl">{step.title}</h3>
                <p className="mt-2 text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="features-heading" className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 id="features-heading" className="text-2xl sm:text-[2rem]">
              Made for everyday trips
            </h2>
            <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((feature) => (
                <li key={feature.title} className="reveal group">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-success/20 text-foreground transition-transform duration-200 motion-safe:group-hover:scale-110">
                    <feature.icon aria-hidden="true" className="size-6" strokeWidth={1.5} />
                  </span>
                  <h3 className="mt-4 text-base font-semibold">{feature.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{feature.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {me ? null : (
          <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-6 rounded-xl bg-primary p-8 text-primary-foreground md:flex-row md:items-center">
              <div>
                <h2 className="text-2xl">Ready for your next trip?</h2>
                <p className="mt-2 text-primary-foreground/90">
                  Create your account now and ask station staff to top up your balance.
                </p>
              </div>
              <Button asChild size="lg" variant="success" className="shrink-0">
                <Link to="/register">Create account</Link>
              </Button>
            </div>
          </section>
        )}
      </main>

      <SiteFooter signedIn={me !== null} />
    </div>
  );
}
