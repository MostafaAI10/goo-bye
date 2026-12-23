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
  const { me } = Route.useRouteContext();
  return (
    <MessagePage
      title="Not allowed"
      description={
        me
          ? "This page isn't available for your account. Go back to the pages you can use."
          : "You need to log in with an account that can open this page."
      }
      actions={
        <>
          <Button asChild>
            {me ? <Link to="/start">Go to my pages</Link> : <Link to="/login">Log in</Link>}
          </Button>
          <Button asChild variant="on-dark">
            <Link to="/">Back to home</Link>
          </Button>
        </>
      }
    />
  );
}
