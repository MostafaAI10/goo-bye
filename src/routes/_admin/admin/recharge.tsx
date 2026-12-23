import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_admin/admin/recharge")({
  head: () => ({
    meta: [{ title: "Recharge balance | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: RechargePage,
});

function RechargePage() {
  return <h1 className="text-2xl sm:text-[2rem]">Recharge balance</h1>;
}
