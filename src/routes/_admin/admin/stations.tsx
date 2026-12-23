import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_admin/admin/stations")({
  head: () => ({
    meta: [{ title: "Stations | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: StationsPage,
});

function StationsPage() {
  return <h1 className="text-2xl sm:text-[2rem]">Stations</h1>;
}
