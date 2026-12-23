import { createFileRoute, Link } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { useState, type FormEvent } from "react";

import { AuthLayout, authLink } from "@/components/AuthLayout";
import { Field } from "@/components/Field";
import { PasswordToggle } from "@/components/PasswordToggle";
import { Button } from "@/components/ui/button";
import { validateRegister, type FieldErrors, type RegisterInput } from "@/lib/validation";

const DESCRIPTION = "Create your Goo bye account to book local train tickets from your prepaid balance.";

export const Route = createFileRoute("/register")({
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
  const [values, setValues] = useState<RegisterInput>({ fullName: "", email: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors<keyof RegisterInput>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [checked, setChecked] = useState(false);

  const update = (key: keyof RegisterInput, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setChecked(false);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateRegister(values);
    setErrors(found);
    setChecked(Object.keys(found).length === 0);
    const first = (["fullName", "email", "password"] as const).find((key) => found[key]);
    if (first) document.getElementById(first)?.focus();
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
        />
        <Field
          id="password"
          label="Password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          value={values.password}
          onChange={(e) => update("password", e.target.value)}
          error={errors.password}
          hint="At least 8 characters, including a letter and a digit."
          trailing={
            <PasswordToggle shown={showPassword} onToggle={() => setShowPassword((s) => !s)} />
          }
        />
        <Button type="submit" size="lg" className="w-full">
          Create account
        </Button>
        <div role="status" aria-live="polite">
          {checked ? (
            <p className="flex items-start gap-2 rounded-lg border border-input bg-secondary p-4 text-sm">
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={1.5} />
              <span>
                Your details look good. Accounts are not switched on yet, so nothing was saved.
              </span>
            </p>
          ) : null}
        </div>
      </form>
    </AuthLayout>
  );
}
