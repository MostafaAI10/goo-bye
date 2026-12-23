import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_user/tickets")({
  head: () => ({
    meta: [{ title: "My tickets | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: TicketsPage,
});

function TicketsPage() {
  return <h1 className="text-2xl sm:text-[2rem]">My tickets</h1>;
}
