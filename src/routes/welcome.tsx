import { createFileRoute, redirect, useNavigate, useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";

import { AuthLayout } from "@/components/AuthLayout";
import { Field } from "@/components/Field";
import { Notice } from "@/components/Notice";
import { Button } from "@/components/ui/button";
import { setFullName } from "@/lib/api";
import { errorMessage } from "@/lib/messages";
import { pendingName } from "@/lib/pending-name";
import { fullNameError } from "@/lib/validation";

/** Shown once after registering, when the account has no name yet (REG-7). */
export const Route = createFileRoute("/welcome")({
  beforeLoad: ({ context }) => {
    if (!context.me) throw redirect({ to: "/login" });
    if (context.me.fullName || context.me.role === "admin") throw redirect({ to: "/start" });
  },
  head: () => ({
    meta: [{ title: "Your account is ready | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: WelcomePage,
});

function WelcomePage() {
  const router = useRouter();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    setName((current) => current || pendingName.read());
  }, []);

  const save = useMutation({
    mutationFn: (value: string) => setFullName(value),
    onSuccess: async () => {
      pendingName.clear();
      await router.invalidate();
      await navigate({ to: "/book" });
    },
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = fullNameError(name);
    setError(found);
    if (found) {
      document.getElementById("fullName")?.focus();
      return;
    }
    save.mutate(name.trim());
  };

  return (
    <AuthLayout
      title="Your account is ready"
      subtitle="Confirm the name to print on your tickets, then book your first trip."
    >
      {save.isError ? (
        <Notice tone="error" title="Your name wasn't saved" className="mb-6">
          {errorMessage(save.error)}
        </Notice>
      ) : null}
      <form noValidate onSubmit={onSubmit} className="space-y-5">
        <Field
          id="fullName"
          label="Full name"
          autoComplete="name"
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={error}
        />
        <Button type="submit" size="lg" className="w-full" disabled={save.isPending}>
          {save.isPending ? "Saving…" : "Continue"}
        </Button>
      </form>
    </AuthLayout>
  );
}
