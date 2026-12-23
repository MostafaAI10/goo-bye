import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_admin/admin/reports")({
  head: () => ({
    meta: [{ title: "Tickets report | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  return <h1 className="text-2xl sm:text-[2rem]">Tickets report</h1>;
}
