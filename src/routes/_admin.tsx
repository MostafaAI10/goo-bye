import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AdminShell } from "@/components/AdminShell";

/** Admin pages. The database functions check the admin role again for every action (SEC-9). */
export const Route = createFileRoute("/_admin")({
  beforeLoad: ({ context }) => {
    if (context.me?.role !== "admin") throw redirect({ to: "/not-allowed" });
    return { me: context.me };
  },
  component: AdminLayout,
});

function AdminLayout() {
  const { me } = Route.useRouteContext();
  return (
    <AdminShell me={me}>
      <Outlet />
    </AdminShell>
  );
}
