import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AdminShell } from "@/components/AdminShell";
import { getSession } from "@/lib/session";

export const Route = createFileRoute("/_admin")({
  beforeLoad: () => {
    if (getSession().role !== "admin") throw redirect({ to: "/not-allowed" });
  },
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <AdminShell session={getSession()}>
      <Outlet />
    </AdminShell>
  );
}
