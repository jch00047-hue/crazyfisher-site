import { useQuery } from "@tanstack/react-query";
import { api, apiBaseUrl, getAccessToken } from "@/lib/api";
import { Card, PageHeader } from "./AdminUI";
import { Download, Mail, ShoppingBag, Users, Gamepad2 } from "lucide-react";

type SubscribersResp = { items: { id: string; email: string; createdAt: string }[]; total: number };

export function Dashboard() {
  const subs = useQuery({
    queryKey: ["admin", "subscribers", { page: 1 }],
    queryFn: () => api<SubscribersResp>("/api/admin/subscribers?page=1&pageSize=10"),
  });
  const products = useQuery({
    queryKey: ["admin", "products"],
    queryFn: () => api<unknown[]>("/api/admin/products"),
  });
  const games = useQuery({
    queryKey: ["admin", "games"],
    queryFn: () => api<unknown[]>("/api/admin/games"),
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

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="At-a-glance status of your site."
        action={
          <button onClick={downloadCsv} className="btn-ghost">
            <Download className="w-4 h-4" />
            Export subscribers CSV
          </button>
        }
      />
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <Stat icon={Mail} label="Subscribers" value={subs.data?.total ?? "—"} />
        <Stat icon={ShoppingBag} label="Products" value={products.data?.length ?? "—"} />
        <Stat icon={Gamepad2} label="Games in rotation" value={games.data?.length ?? "—"} />
      </div>
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-toxic" />
            <h2 className="font-display uppercase tracking-widest text-xs">Newest subscribers</h2>
          </div>
          <span className="text-xs text-white/40">Last 10</span>
        </div>
        <ul className="divide-y divide-edge">
          {(subs.data?.items ?? []).map((s) => (
            <li key={s.id} className="py-2.5 flex justify-between items-center text-sm">
              <span>{s.email}</span>
              <span className="text-white/40 text-xs">
                {new Date(s.createdAt).toLocaleDateString()}
              </span>
            </li>
          ))}
          {!subs.data?.items.length && (
            <li className="py-8 text-center text-white/40 text-sm">No subscribers yet.</li>
          )}
        </ul>
      </Card>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
}) {
  return (
    <Card className="flex items-center justify-between">
      <div>
        <div className="text-[10px] uppercase tracking-[.25em] text-white/50 font-display">{label}</div>
        <div className="mt-1 font-display font-black text-3xl text-toxic">{value}</div>
      </div>
      <Icon className="w-8 h-8 text-toxic/60" />
    </Card>
  );
}
