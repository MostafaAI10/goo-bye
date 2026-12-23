import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AppHeader } from "@/components/AppHeader";

/** Passenger pages. The database functions check the role again for every action (SEC-9). */
export const Route = createFileRoute("/_user")({
  beforeLoad: ({ context }) => {
    if (context.me?.role !== "user") throw redirect({ to: "/not-allowed" });
    if (!context.me.fullName) throw redirect({ to: "/welcome" });
    return { me: context.me };
  },
  component: UserLayout,
});

function UserLayout() {
  const { me } = Route.useRouteContext();
  return (
    <div className="min-h-screen pb-24 md:pb-0 print:pb-0">
      <AppHeader me={me} />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 print:p-0">
        <Outlet />
      </main>
    </div>
  );
}
