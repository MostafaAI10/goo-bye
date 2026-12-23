import { createFileRoute, Link } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { useState, type FormEvent } from "react";

import { AuthLayout, authLink } from "@/components/AuthLayout";
import { Field } from "@/components/Field";
import { PasswordToggle } from "@/components/PasswordToggle";
import { Button } from "@/components/ui/button";
import { validateLogin, type FieldErrors, type LoginInput } from "@/lib/validation";

const DESCRIPTION = "Log in to Goo bye to book train tickets, view your tickets and print receipts.";

export const Route = createFileRoute("/login")({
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
  const [values, setValues] = useState<LoginInput>({ email: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors<keyof LoginInput>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [checked, setChecked] = useState(false);

  const update = (key: keyof LoginInput, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setChecked(false);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateLogin(values);
    setErrors(found);
    setChecked(Object.keys(found).length === 0);
    const first = (["email", "password"] as const).find((key) => found[key]);
    if (first) document.getElementById(first)?.focus();
  };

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
      <form noValidate onSubmit={onSubmit} className="space-y-5">
        <Field
          id="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          maxLength={150}
          value={values.email}
          onChange={(e) => update("email", e.target.value)}
          error={errors.email}
        />
        <Field
          id="password"
          label="Password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          value={values.password}
          onChange={(e) => update("password", e.target.value)}
          error={errors.password}
          trailing={
            <PasswordToggle shown={showPassword} onToggle={() => setShowPassword((s) => !s)} />
          }
        />
        <Button type="submit" size="lg" className="w-full">
          Log in
        </Button>
        <div role="status" aria-live="polite">
          {checked ? (
            <p className="flex items-start gap-2 rounded-lg border border-input bg-secondary p-4 text-sm">
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={1.5} />
              <span>Logging in is not switched on yet, so you were not signed in.</span>
            </p>
          ) : null}
        </div>
      </form>
    </AuthLayout>
  );
}
