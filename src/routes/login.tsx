import { SignInButton } from "@lovable.dev/lovable-auth-js";
import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { AuthLayout, authLink } from "@/components/AuthLayout";
import { Field } from "@/components/Field";
import { Notice } from "@/components/Notice";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";
import { validateLogin } from "@/lib/validation";

const DESCRIPTION =
  "Log in to Goo bye to book train tickets, view your tickets and print receipts.";

interface LoginSearch {
  error?: string;
  error_description?: string;
  ended?: string;
}

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): LoginSearch => {
    const out: LoginSearch = {};
    const error = search["error"];
    const description = search["error_description"];
    const ended = search["ended"];
    if (typeof error === "string" && error) out.error = error;
    if (typeof description === "string" && description) out.error_description = description;
    if (typeof ended === "string" && ended) out.ended = ended;
    return out;
  },
  beforeLoad: ({ context, search }) => {
    if (context.me && !search.error) throw redirect({ to: "/start" });
  },
  head: () => ({
    meta: [
      { title: "Log in | Goo bye" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Log in | Goo bye" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const router = useRouter();
  const search = Route.useSearch();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateLogin({ email });
    setEmailError(found.email);
    setFailure(null);
    if (found.email) {
      document.getElementById("email")?.focus();
      return;
    }
    setBusy(true);
    void lovable.auth
      .signIn({
        callbackURL: "/start",
        errorCallbackURL: "/login",
        loginMethod: "email",
        loginHint: email.trim(),
        locale: "en",
      })
      .then(({ error }) => {
        setBusy(false);
        if (!error) void router.invalidate();
        else if (error.name !== "AbortError") setFailure(error.message);
      });
  };

  const returnedError = search.error
    ? (search.error_description ??
      (search.error === "access_denied"
        ? "This account isn't allowed to log in."
        : "Please try again."))
    : null;

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in as a passenger or as station staff."
      footer={
        <>
          New to Goo bye?{" "}
          <Link to="/register" className={authLink}>
            Create an account
          </Link>
        </>
      }
    >
      {search.ended === "idle" ? (
        <Notice tone="info" title="You were logged out" className="mb-6">
          Your session ended after 30 minutes without activity. Log in again to continue.
        </Notice>
      ) : null}
      {returnedError || failure ? (
        <Notice tone="error" title="Logging in didn't complete" className="mb-6">
          {failure ?? returnedError}
        </Notice>
      ) : null}
      <form noValidate onSubmit={onSubmit} className="space-y-5">
        <Field
          id="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          maxLength={150}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={emailError}
          hint="You'll enter your password on the next, secure step."
        />
        <Button type="submit" size="lg" className="w-full" aria-busy={busy}>
          Log in
        </Button>
      </form>
      <div className="mt-6 border-t border-border pt-6">
        <SignInButton
          client={lovable.auth}
          callbackURL="/start"
          errorCallbackURL="/login"
          loginMethod="lovable"
          locale="en"
          onSignedIn={() => {
            void router.invalidate();
          }}
          onError={(e) => setFailure(e.message)}
        >
          <Button type="button" variant="outline" size="lg" className="w-full">
            Continue with Lovable
          </Button>
        </SignInButton>
      </div>
    </AuthLayout>
  );
}
