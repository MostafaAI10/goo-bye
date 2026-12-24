import { Check, ChevronsUpDown, CircleAlert } from "lucide-react";
import { useState } from "react";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Station } from "@/lib/api";
import { cn } from "@/lib/utils";

/** Searchable station list with a visible label and an inline error. */
export function StationSelect({
  id,
  label,
  stations,
  value,
  onChange,
  error,
}: {
  id: string;
  label: string;
  stations: Station[];
  value: number | null;
  onChange: (stationId: number) => void;
  error?: string | undefined;
}) {
  const [open, setOpen] = useState(false);
  const selected = stations.find((s) => s.stationId === value);
  return (
    <div className="space-y-2">
      <span id={`${id}-label`} className="block text-sm font-semibold">
        {label}
      </span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-labelledby={`${id}-label ${id}`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className={cn(
              "flex h-12 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-input bg-card px-4 text-left text-base transition-colors duration-150 focus-visible:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
              error && "border-destructive",
            )}
          >
            <span className={cn("truncate", !selected && "text-muted-foreground")}>
              {selected ? `${selected.name} (${selected.code})` : "Choose a station"}
            </span>
            <ChevronsUpDown
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
              strokeWidth={1.5}
            />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-(--radix-popover-trigger-width) rounded-xl p-0">
          <Command>
            <CommandInput
              placeholder="Search stations"
              aria-label={`Search ${label.toLowerCase()}`}
            />
            <CommandList>
              <CommandEmpty>No station matches.</CommandEmpty>
              <CommandGroup>
                {stations.map((station) => (
                  <CommandItem
                    key={station.stationId}
                    value={`${station.name} ${station.code}`}
                    onSelect={() => {
                      onChange(station.stationId);
                      setOpen(false);
                    }}
                    className="cursor-pointer data-[selected=true]:bg-primary/10 data-[selected=true]:text-foreground"
                  >
                    <Check
                      aria-hidden="true"
                      className={cn(
                        "size-4 text-primary",
                        station.stationId === value ? "opacity-100" : "opacity-0",
                      )}
                      strokeWidth={1.5}
                    />
                    <span className="truncate">{station.name}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{station.code}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {error ? (
        <p
          id={`${id}-error`}
          className="flex items-start gap-1.5 text-sm font-medium text-destructive"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
