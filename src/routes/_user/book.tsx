import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_user/book")({
  head: () => ({
    meta: [{ title: "Book ticket | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: BookPage,
});

function BookPage() {
  return <h1 className="text-2xl sm:text-[2rem]">Book ticket</h1>;
}
