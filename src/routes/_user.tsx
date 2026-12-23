import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AppHeader } from "@/components/AppHeader";
import { getSession } from "@/lib/session";

export const Route = createFileRoute("/_user")({
  beforeLoad: () => {
    if (getSession().role !== "user") throw redirect({ to: "/not-allowed" });
  },
  component: UserLayout,
});

function UserLayout() {
  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <AppHeader session={getSession()} />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
