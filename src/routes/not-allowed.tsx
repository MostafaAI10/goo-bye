import { createFileRoute, Link } from "@tanstack/react-router";

import { MessagePage } from "@/components/MessagePage";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/not-allowed")({
  head: () => ({
    meta: [
      { title: "Not allowed | Goo bye" },
      { name: "description", content: "This page is not available for your account." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Not allowed | Goo bye" },
      { property: "og:description", content: "This page is not available for your account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NotAllowedPage,
});

function NotAllowedPage() {
  return (
    <MessagePage
      title="Not allowed"
      description="This page isn't available for your account. Log in with an account that can open it, or go back to the home page."
      actions={
        <>
          <Button asChild>
            <Link to="/login">Log in</Link>
          </Button>
          <Button asChild variant="on-dark">
            <Link to="/">Back to home</Link>
          </Button>
        </>
      }
    />
  );
}
