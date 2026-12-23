import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_user/account")({
  head: () => ({
    meta: [{ title: "Account | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: AccountPage,
});

function AccountPage() {
  return <h1 className="text-2xl sm:text-[2rem]">Account</h1>;
}
