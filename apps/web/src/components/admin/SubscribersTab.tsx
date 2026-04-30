import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, Search, Download } from "lucide-react";
import { toast } from "sonner";
import { api, apiBaseUrl, getAccessToken } from "@/lib/api";
import { Card, PageHeader, inputClass } from "./AdminUI";

type Sub = { id: string; email: string; createdAt: string; source: string | null };
type Resp = { items: Sub[]; total: number; page: number; pageSize: number };

export function SubscribersTab() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const { data } = useQuery({
    queryKey: ["admin", "subscribers", { q, page }],
    queryFn: () => api<Resp>(`/api/admin/subscribers?q=${encodeURIComponent(q)}&page=${page}&pageSize=50`),
  });

  const del = useMutation({
    mutationFn: (id: string) => api(`/api/admin/subscribers/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "subscribers"] });
      toast.success("Removed.");
    },
  });

  function downloadCsv() {
    const tok = getAccessToken();
    fetch(`${apiBaseUrl}/api/admin/subscribers.csv`, {
      headers: { Authorization: `Bearer ${tok}` },
    })
      .then((r) => r.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "subscribers.csv";
        a.click();
        URL.revokeObjectURL(url);
      });
  }

  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / (data?.pageSize ?? 50)));

  return (
    <div>
      <PageHeader
        title="Subscribers"
        subtitle={`${data?.total ?? 0} total`}
        action={
          <button onClick={downloadCsv} className="btn-ghost">
            <Download className="w-4 h-4" /> CSV
          </button>
        }
      />
      <Card>
        <div className="relative mb-4">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            className={inputClass + " pl-10"}
            placeholder="Search by email…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <table className="w-full text-sm">
          <thead className="text-[10px] uppercase tracking-[.25em] text-white/40 font-display">
            <tr className="border-b border-edge">
              <th className="text-left py-2">Email</th>
              <th className="text-left py-2">Source</th>
              <th className="text-left py-2">Joined</th>
              <th className="text-right py-2">—</th>
            </tr>
          </thead>
          <tbody>
            {(data?.items ?? []).map((s) => (
              <tr key={s.id} className="border-b border-edge/60">
                <td className="py-2.5">{s.email}</td>
                <td className="py-2.5 text-white/50">{s.source ?? "—"}</td>
                <td className="py-2.5 text-white/50">{new Date(s.createdAt).toLocaleDateString()}</td>
                <td className="py-2.5 text-right">
                  <button onClick={() => del.mutate(s.id)} className="text-red-400/80 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data?.items.length && (
          <div className="py-12 text-center text-white/40 text-sm">No subscribers.</div>
        )}
        {totalPages > 1 && (
          <div className="flex justify-between mt-4 text-xs uppercase tracking-widest font-display">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="text-white/60 hover:text-toxic disabled:opacity-30"
            >
              ← Prev
            </button>
            <span>
              Page {page} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="text-white/60 hover:text-toxic disabled:opacity-30"
            >
              Next →
            </button>
          </div>
        )}
      </Card>
    </div>
  );
}
