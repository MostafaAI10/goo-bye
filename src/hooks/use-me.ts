import { useRouteContext } from "@tanstack/react-router";

/** The signed-in person loaded by the root route, or null for visitors. */
export function useMe() {
  return useRouteContext({ from: "__root__" }).me;
}
