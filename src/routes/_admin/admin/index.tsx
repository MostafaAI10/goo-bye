import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_admin/admin/")({
  head: () => ({
    meta: [{ title: "Dashboard | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  return <h1 className="text-2xl sm:text-[2rem]">Dashboard</h1>;
}
