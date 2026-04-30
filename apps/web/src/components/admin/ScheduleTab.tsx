import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Btn, Card, Field, PageHeader, inputClass } from "./AdminUI";

type Slot = { id?: number; day: string; time: string; label: string; live: boolean };
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export function ScheduleTab() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin", "schedule"],
    queryFn: () => api<Slot[]>("/api/admin/schedule"),
  });
  const [rows, setRows] = useState<Slot[]>([]);
  useEffect(() => {
    if (data) {
      const map = new Map(data.map((s) => [s.day, s]));
      setRows(
        DAYS.map(
          (d) =>
            map.get(d) ?? { day: d, time: "—", label: "Off", live: false }
        )
      );
    }
  }, [data]);

  const save = useMutation({
    mutationFn: (body: Slot[]) =>
      api("/api/admin/schedule", {
        method: "PUT",
        body: JSON.stringify(
          body.map(({ day, time, label, live }) => ({ day, time, label, live }))
        ),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "schedule"] });
      qc.invalidateQueries({ queryKey: ["schedule"] });
      toast.success("Schedule saved.");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Save failed"),
  });

  function update(idx: number, patch: Partial<Slot>) {
    const copy = [...rows];
    copy[idx] = { ...copy[idx], ...patch };
    setRows(copy);
  }

  return (
    <div className="max-w-4xl">
      <PageHeader title="Schedule" subtitle="Weekly cadence — 7 slots." />
      <Card>
        <div className="grid gap-3">
          {rows.map((r, i) => (
            <div key={r.day} className="grid md:grid-cols-[80px_180px_1fr_auto] gap-3 items-end">
              <div className="text-toxic font-display uppercase tracking-widest">{r.day}</div>
              <Field label="Time">
                <input
                  className={inputClass}
                  value={r.time}
                  onChange={(e) => update(i, { time: e.target.value })}
                />
              </Field>
              <Field label="Label">
                <input
                  className={inputClass}
                  value={r.label}
                  onChange={(e) => update(i, { label: e.target.value })}
                />
              </Field>
              <label className="flex items-center gap-2 text-xs uppercase tracking-widest font-display whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={r.live}
                  onChange={(e) => update(i, { live: e.target.checked })}
                  className="accent-toxic w-4 h-4"
                />
                Live
              </label>
            </div>
          ))}
          <div className="pt-3 border-t border-edge">
            <Btn onClick={() => save.mutate(rows)} disabled={save.isPending}>
              {save.isPending ? "Saving…" : "Save schedule"}
            </Btn>
          </div>
        </div>
      </Card>
    </div>
  );
}
