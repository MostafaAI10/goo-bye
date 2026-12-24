import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { AuthLayout, authLink } from "@/components/AuthLayout";
import { Field } from "@/components/Field";
import { Notice } from "@/components/Notice";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";
import { pendingName } from "@/lib/pending-name";
import { validateRegister, type FieldErrors, type RegisterInput } from "@/lib/validation";

const DESCRIPTION =
  "Create your Goo bye account to book local train tickets from your prepaid balance.";

export const Route = createFileRoute("/register")({
  beforeLoad: ({ context }) => {
    if (context.me) throw redirect({ to: "/start" });
  },
  head: () => ({
    meta: [
      { title: "Create your account | Goo bye" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Create your account | Goo bye" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const router = useRouter();
  const [values, setValues] = useState<RegisterInput>({ fullName: "", email: "" });
  const [errors, setErrors] = useState<FieldErrors<keyof RegisterInput>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const update = (key: keyof RegisterInput, value: string) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateRegister(values);
    setErrors(found);
    setFailure(null);
    const first = (["fullName", "email"] as const).find((key) => found[key]);
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }
    pendingName.save(values.fullName.trim());
    setBusy(true);
    void lovable.auth
      .signUp({
        callbackURL: "/start",
        newUserCallbackURL: "/welcome",
        errorCallbackURL: "/login",
        loginMethod: "email",
        loginHint: values.email.trim(),
        locale: "en",
      })
      .then(({ error }) => {
        setBusy(false);
        if (!error) void router.invalidate();
        else if (error.name !== "AbortError") setFailure(error.message);
      });
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes a minute. Your balance starts at zero."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className={authLink}>
            Log in
          </Link>
        </>
      }
    >
      {failure ? (
        <Notice tone="error" title="Your account wasn't created" className="mb-6">
          {failure}
        </Notice>
      ) : null}
      <form noValidate onSubmit={onSubmit} className="space-y-5">
        <Field
          id="fullName"
          label="Full name"
          autoComplete="name"
          maxLength={100}
          value={values.fullName}
          onChange={(e) => update("fullName", e.target.value)}
          error={errors.fullName}
        />
        <Field
          id="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          maxLength={150}
          value={values.email}
          onChange={(e) => update("email", e.target.value)}
          error={errors.email}
          hint="You'll choose your password on the next, secure step."
        />
        <Button type="submit" size="lg" className="w-full" aria-busy={busy}>
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}
