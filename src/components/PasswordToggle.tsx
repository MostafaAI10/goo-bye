import { Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";

export function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-10 text-muted-foreground"
      aria-label={shown ? "Hide password" : "Show password"}
      aria-pressed={shown}
      onClick={onToggle}
    >
      {shown ? (
        <EyeOff aria-hidden="true" strokeWidth={1.5} />
      ) : (
        <Eye aria-hidden="true" strokeWidth={1.5} />
      )}
    </Button>
  );
}
