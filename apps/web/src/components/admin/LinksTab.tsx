import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Btn, Card, Field, PageHeader, inputClass } from "./AdminUI";

type Link = { platform: string; url: string; order: number; liveOverride: boolean };

const PLATFORMS = ["facebook", "twitch", "youtube", "instagram"] as const;

export function LinksTab() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin", "links"],
    queryFn: () => api<Link[]>("/api/admin/links"),
  });
  const [rows, setRows] = useState<Link[]>([]);
  useEffect(() => {
    if (data) {
      // Ensure all 4 platforms exist
      const map = new Map(data.map((d) => [d.platform, d]));
      setRows(
        PLATFORMS.map(
          (p, i) =>
            map.get(p) ?? { platform: p, url: "", order: i, liveOverride: false }
        )
      );
    }
  }, [data]);

  const save = useMutation({
    mutationFn: (body: Link[]) =>
      api("/api/admin/links", { method: "PUT", body: JSON.stringify(body) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "links"] });
      qc.invalidateQueries({ queryKey: ["links"] });
      toast.success("Links updated.");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Save failed"),
  });

  return (
    <div className="max-w-3xl">
      <PageHeader title="Links" subtitle="Where the world finds you." />
      <Card>
        <div className="grid gap-4">
          {rows.map((row, idx) => (
            <div key={row.platform} className="grid md:grid-cols-[120px_1fr_auto] gap-3 items-end">
              <div>
                <div className="text-[10px] uppercase tracking-[.25em] text-toxic font-display">
                  {row.platform}
                </div>
              </div>
              <Field label="URL">
                <input
                  className={inputClass}
                  value={row.url}
                  onChange={(e) => {
                    const copy = [...rows];
                    copy[idx] = { ...row, url: e.target.value };
                    setRows(copy);
                  }}
                />
              </Field>
              <label className="flex items-center gap-2 text-xs uppercase tracking-widest font-display">
                <input
                  type="checkbox"
                  checked={row.liveOverride}
                  onChange={(e) => {
                    const copy = [...rows];
                    copy[idx] = { ...row, liveOverride: e.target.checked };
                    setRows(copy);
                  }}
                  className="accent-toxic w-4 h-4"
                />
                Live now
              </label>
            </div>
          ))}
          <div className="pt-3 border-t border-edge">
            <Btn onClick={() => save.mutate(rows)} disabled={save.isPending}>
              {save.isPending ? "Saving…" : "Save links"}
            </Btn>
          </div>
        </div>
      </Card>
    </div>
  );
}
