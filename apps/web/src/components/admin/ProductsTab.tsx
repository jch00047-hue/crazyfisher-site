import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2, Sparkles, Upload } from "lucide-react";
import { api, apiBaseUrl, getAccessToken } from "@/lib/api";
import { Btn, Card, Field, PageHeader, inputClass } from "./AdminUI";

const CATS = ["hoodie", "tee", "cap", "mousepad", "beanie", "sticker", "other"] as const;

type Product = {
  id: string;
  name: string;
  category: (typeof CATS)[number];
  imageUrl: string;
  price: number | null;
  productUrl: string | null;
  order: number;
  inStock: boolean;
};

export function ProductsTab() {
  const qc = useQueryClient();
  const { data: products = [] } = useQuery({
    queryKey: ["admin", "products"],
    queryFn: () => api<Product[]>("/api/admin/products"),
  });

  const create = useMutation({
    mutationFn: (p: Partial<Product>) =>
      api("/api/admin/products", { method: "POST", body: JSON.stringify(p) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product added.");
    },
  });
  const update = useMutation({
    mutationFn: ({ id, ...rest }: Partial<Product> & { id: string }) =>
      api(`/api/admin/products/${id}`, { method: "PUT", body: JSON.stringify(rest) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product updated.");
    },
  });
  const del = useMutation({
    mutationFn: (id: string) => api(`/api/admin/products/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Removed.");
    },
  });

  return (
    <div>
      <PageHeader
        title="Merch"
        subtitle="Edit products, upload images, generate AI mockups."
        action={
          <Btn
            onClick={() =>
              create.mutate({
                name: "New product",
                category: "tee",
                imageUrl: "/uploads/seed-tee.svg",
                order: products.length,
                inStock: true,
              })
            }
          >
            <Plus className="w-4 h-4" /> New product
          </Btn>
        }
      />
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {products.map((p) => (
          <ProductRow key={p.id} product={p} onUpdate={(patch) => update.mutate({ id: p.id, ...patch })} onDelete={() => del.mutate(p.id)} />
        ))}
      </div>
    </div>
  );
}

function ProductRow({
  product,
  onUpdate,
  onDelete,
}: {
  product: Product;
  onUpdate: (patch: Partial<Product>) => void;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState(product);
  const [busy, setBusy] = useState(false);

  function setField<K extends keyof Product>(k: K, v: Product[K]) {
    setDraft((d) => ({ ...d, [k]: v }));
  }

  async function uploadFile(f: File) {
    setBusy(true);
    const fd = new FormData();
    fd.append("file", f);
    const tok = getAccessToken();
    const res = await fetch(`${apiBaseUrl}/api/admin/upload`, {
      method: "POST",
      body: fd,
      headers: { Authorization: `Bearer ${tok}` },
    });
    setBusy(false);
    if (!res.ok) {
      toast.error("Upload failed");
      return;
    }
    const json = await res.json();
    setField("imageUrl", json.url);
    onUpdate({ imageUrl: json.url });
    toast.success("Image uploaded");
  }

  async function genMockup() {
    setBusy(true);
    try {
      const json = await api<{ imageUrl: string }>("/api/admin/generate-mockup", {
        method: "POST",
        body: JSON.stringify({
          productType: draft.category,
          logoUrl: "/cf-logo",
        }),
      });
      setField("imageUrl", json.imageUrl);
      onUpdate({ imageUrl: json.imageUrl });
      toast.success("Mockup generated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Mockup failed");
    } finally {
      setBusy(false);
    }
  }

  const imgSrc = draft.imageUrl?.startsWith("http")
    ? draft.imageUrl
    : `${apiBaseUrl}${draft.imageUrl}`;

  return (
    <Card>
      <div className="aspect-square bg-base border border-edge rounded mb-3 overflow-hidden grid place-items-center">
        {draft.imageUrl ? (
          <img src={imgSrc} alt={draft.name} className="w-full h-full object-cover" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />
        ) : (
          <span className="text-white/30 text-xs uppercase tracking-widest font-display">No image</span>
        )}
      </div>
      <div className="grid gap-2.5">
        <Field label="Name">
          <input
            className={inputClass}
            value={draft.name}
            onChange={(e) => setField("name", e.target.value)}
            onBlur={() => onUpdate({ name: draft.name })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Category">
            <select
              className={inputClass}
              value={draft.category}
              onChange={(e) => {
                setField("category", e.target.value as any);
                onUpdate({ category: e.target.value as any });
              }}
            >
              {CATS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Price (USD)">
            <input
              type="number"
              step="0.01"
              className={inputClass}
              value={draft.price ?? ""}
              onChange={(e) => setField("price", e.target.value ? Number(e.target.value) : null)}
              onBlur={() => onUpdate({ price: draft.price })}
            />
          </Field>
        </div>
        <Field label="Product URL (optional)">
          <input
            className={inputClass}
            value={draft.productUrl ?? ""}
            onChange={(e) => setField("productUrl", e.target.value || null)}
            onBlur={() => onUpdate({ productUrl: draft.productUrl })}
          />
        </Field>
        <div className="flex items-center justify-between gap-2 pt-1">
          <label className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-display">
            <input
              type="checkbox"
              checked={draft.inStock}
              onChange={(e) => {
                setField("inStock", e.target.checked);
                onUpdate({ inStock: e.target.checked });
              }}
              className="accent-toxic w-4 h-4"
            />
            In stock
          </label>
          <button onClick={onDelete} className="text-red-400/80 hover:text-red-400">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-edge mt-2">
          <label className="btn-ghost cursor-pointer justify-center">
            <Upload className="w-4 h-4" />
            <span>Upload</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0])}
            />
          </label>
          <Btn onClick={genMockup} disabled={busy} variant="ghost">
            <Sparkles className="w-4 h-4" />
            {busy ? "Working…" : "Mockup"}
          </Btn>
        </div>
      </div>
    </Card>
  );
}
