import { createServerFn } from "@tanstack/react-start";

import type { Me } from "./session";

/**
 * Reads who is signed in from the session cookie and makes sure their account rows exist
 * (AbstractPerson plus User or Admin, REG-6). Role and balance come from the database only.
 */
export const getMe = createServerFn({ method: "GET" }).handler(async (): Promise<Me | null> => {
  const { getRequest, setResponseHeader } = await import("@tanstack/react-start/server");
  const { lovable } = await import("@/integrations/lovable.server");
  setResponseHeader("Cache-Control", "private, no-store");
  const request = getRequest();
  if (!request) return null;
  const session = await lovable.auth.getClientSession({ request });
  if (!session) return null;

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("ensure_person", {
    _id: session.user.id,
    _email: session.user.email ?? "",
    _name: session.user.name ?? "",
  });
  if (error || !data || typeof data !== "object" || Array.isArray(data)) {
    console.error("Could not load the signed-in account", error?.message);
    return null;
  }
  const row = data as Record<string, unknown>;
  return {
    role: row["role"] === "admin" ? "admin" : "user",
    fullName: typeof row["fullName"] === "string" ? row["fullName"] : "",
    email:
      typeof row["email"] === "string" && !row["email"].endsWith(".invalid") ? row["email"] : "",
    balance: Number(row["balance"] ?? 0),
  };
});
