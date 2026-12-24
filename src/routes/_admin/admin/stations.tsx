import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Info, MapPin } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/EmptyState";
import { Field } from "@/components/Field";
import { LoadError } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { addStation, ApiError, listFares, listStations } from "@/lib/api";
import { errorMessage } from "@/lib/messages";
import { validateStation, type StationInput } from "@/lib/rules";

export const Route = createFileRoute("/_admin/admin/stations")({
  head: () => ({
    meta: [{ title: "Stations | Goo bye" }, { name: "robots", content: "noindex" }],
  }),
  component: StationsPage,
});

function StationsPage() {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<StationInput>({ name: "", code: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof StationInput, string>>>({});

  const data = useQuery({
    queryKey: ["stations-and-fares"],
    queryFn: async () => {
      const [stations, fares] = await Promise.all([listStations(), listFares()]);
      return { stations, fares };
    },
  });
  const withFares = useMemo(() => {
    const ids = new Set<number>();
    for (const fare of data.data?.fares ?? []) {
      ids.add(fare.sourceStationId);
      ids.add(fare.destinationStationId);
    }
    return ids;
  }, [data.data]);

  const add = useMutation({
    mutationFn: (input: StationInput) => addStation(input.name.trim(), input.code.trim()),
    onSuccess: async (station) => {
      setValues({ name: "", code: "" });
      toast.success(`Station ${station.name} added`);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["stations-and-fares"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }),
      ]);
    },
    onError: (error) => {
      const message = errorMessage(error);
      if (error instanceof ApiError && /name/.test(error.code)) setErrors({ name: message });
      else if (error instanceof ApiError && /code/.test(error.code)) setErrors({ code: message });
      toast.error(message);
    },
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateStation(values);
    // Friendly duplicate check before asking the database, which checks again (STN-3).
    const taken = data.data?.stations ?? [];
    if (!found.name && taken.some((s) => s.name.toLowerCase() === values.name.trim().toLowerCase()))
      found.name = "A station with this name already exists.";
    if (!found.code && taken.some((s) => s.code.toLowerCase() === values.code.trim().toLowerCase()))
      found.code = "A station with this code already exists.";
    setErrors(found);
    const first = (["name", "code"] as const).find((key) => found[key]);
    if (first) {
      document.getElementById(`station-${first}`)?.focus();
      return;
    }
    add.mutate(values);
  };

  return (
    <>
      <PageHeader
        title="Stations"
        description="Add a station and see the stations in the network."
      />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <form
          noValidate
          onSubmit={onSubmit}
          className="space-y-5 rounded-xl border border-border bg-card p-5 sm:p-6"
        >
          <h2 className="text-xl">Add station</h2>
          <Field
            id="station-name"
            label="Station name"
            maxLength={100}
            autoComplete="off"
            value={values.name}
            onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
            error={errors.name}
          />
          <Field
            id="station-code"
            label="Station code"
            maxLength={10}
            autoComplete="off"
            className="uppercase"
            value={values.code}
            onChange={(e) => setValues((v) => ({ ...v, code: e.target.value }))}
            error={errors.code}
            hint="2 to 10 letters or digits, like CEN."
          />
          <Button type="submit" size="lg" disabled={add.isPending}>
            {add.isPending ? "Adding…" : "Add station"}
          </Button>
          <p className="flex items-start gap-2 rounded-lg bg-secondary p-4 text-sm">
            <Info
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-primary"
              strokeWidth={1.5}
            />
            <span>A new station appears for booking only after fares exist for it.</span>
          </p>
        </form>

        <section aria-labelledby="stations-heading" className="min-w-0">
          <h2 id="stations-heading" className="sr-only">
            Existing stations
          </h2>
          {data.isPending ? (
            <Skeleton className="h-80 rounded-xl" />
          ) : data.isError ? (
            <LoadError message={errorMessage(data.error)} onRetry={() => void data.refetch()} />
          ) : data.data.stations.length === 0 ? (
            <EmptyState
              icon={MapPin}
              title="No stations yet"
              description="Add the first station with the form."
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Booking</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.stations.map((station) => (
                    <TableRow key={station.stationId} className="even:bg-secondary/50">
                      <TableCell className="font-semibold">{station.name}</TableCell>
                      <TableCell className="font-mono">{station.code}</TableCell>
                      <TableCell>
                        {withFares.has(station.stationId) ? (
                          <span className="inline-flex rounded-full bg-success px-3 py-1 text-xs font-semibold text-success-foreground">
                            Open for booking
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-muted-foreground">
                            Waiting for fares
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
