import { createFileRoute, redirect } from "@tanstack/react-router";

/** Where everyone lands after logging in: the home page of their role (LOG-7). */
export const Route = createFileRoute("/start")({
  beforeLoad: ({ context }) => {
    if (!context.me) throw redirect({ to: "/login" });
    if (context.me.role === "admin") throw redirect({ to: "/admin" });
    throw redirect({ to: "/book" });
  },
});
