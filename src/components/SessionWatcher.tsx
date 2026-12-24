import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import { lovable } from "@/integrations/lovable-client";
import { SESSION_IDLE_MINUTES } from "@/lib/config";

const ACTIVITY_KEY = "goobye.lastActivity";
const IDLE_MS = SESSION_IDLE_MINUTES * 60_000;

/**
 * Keeps the pages in step with the session: reloads route data when the browser's
 * session differs from the one the server rendered, and ends the session after
 * 30 minutes without activity (LOG-7).
 */
export function SessionWatcher({ serverUserId }: { serverUserId: string | null }) {
  const router = useRouter();
  const { data, isPending } = lovable.auth.useSession();
  const clientUserId = data?.user.id ?? null;
  const lastSynced = useRef<string | null>(serverUserId);

  useEffect(() => {
    if (isPending) return;
    if (clientUserId === serverUserId) {
      lastSynced.current = clientUserId;
      return;
    }
    if (lastSynced.current === clientUserId) return;
    lastSynced.current = clientUserId;
    void router.invalidate();
  }, [clientUserId, isPending, serverUserId, router]);

  useEffect(() => {
    if (!clientUserId) return;
    const readLast = () => Number(window.localStorage.getItem(ACTIVITY_KEY) ?? 0);
    let lastWrite = 0;
    const touch = () => {
      const now = Date.now();
      if (now - lastWrite < 5000) return;
      lastWrite = now;
      window.localStorage.setItem(ACTIVITY_KEY, String(now));
    };
    let ended = false;
    const check = () => {
      const last = readLast();
      if (ended || !last || Date.now() - last < IDLE_MS) return;
      ended = true;
      window.localStorage.removeItem(ACTIVITY_KEY);
      void lovable.auth
        .signOut({ callbackURL: "/login?ended=idle" })
        .then(() => router.invalidate());
    };
    if (!readLast()) touch();
    check();
    const events = ["pointerdown", "keydown", "scroll"] as const;
    for (const name of events) window.addEventListener(name, touch, { passive: true });
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(check, 30_000);
    return () => {
      for (const name of events) window.removeEventListener(name, touch);
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, [clientUserId, router]);

  return null;
}
