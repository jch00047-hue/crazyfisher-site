import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { shopSettingsSchema, type ShopSettingsInput } from "@crazyfisher/shared";
import { api } from "@/lib/api";
import { Btn, Card, Field, PageHeader, inputClass } from "./AdminUI";

export function ShopTab() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin", "shop"],
    queryFn: () => api<ShopSettingsInput>("/api/admin/shop"),
  });
  const form = useForm<ShopSettingsInput>({
    resolver: zodResolver(shopSettingsSchema),
    defaultValues: data,
  });
  useEffect(() => {
    if (data) form.reset(data);
  }, [data]);

  const save = useMutation({
    mutationFn: (v: ShopSettingsInput) =>
      api("/api/admin/shop", { method: "PUT", body: JSON.stringify(v) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "shop"] });
      qc.invalidateQueries({ queryKey: ["shop"] });
      toast.success("Shop settings saved.");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Save failed"),
  });

  return (
    <div className="max-w-2xl">
      <PageHeader title="Shop settings" subtitle="Flip the storefront live and set the URL." />
      <Card>
        <form onSubmit={form.handleSubmit((v) => save.mutate(v))} className="grid gap-4">
          <label className="flex items-center gap-3 p-4 border border-edge rounded">
            <input
              type="checkbox"
              {...form.register("isLive")}
              className="accent-toxic w-5 h-5"
            />
            <div>
              <div className="font-display uppercase tracking-widest text-sm">Shop is live</div>
              <div className="text-xs text-white/50">When on, merch cards link out and the big CTA appears.</div>
            </div>
          </label>
          <Field label="Primary URL" hint="Fourthwall, Shopify, Printful — wherever the shop lives.">
            <input {...form.register("primaryUrl")} className={inputClass} placeholder="https://crazyfisher.fourthwall.com" />
          </Field>
          <Field label="CTA label">
            <input {...form.register("ctaLabel")} className={inputClass} />
          </Field>
          <Btn type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save shop"}</Btn>
        </form>
      </Card>
    </div>
  );
}
