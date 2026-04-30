import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { changePasswordSchema, type ChangePasswordInput } from "@crazyfisher/shared";
import { Upload } from "lucide-react";
import { api, apiBaseUrl, getAccessToken } from "@/lib/api";
import { Btn, Card, Field, PageHeader, inputClass } from "./AdminUI";

export function SettingsTab() {
  const qc = useQueryClient();
  const { data: profile } = useQuery({
    queryKey: ["admin", "profile"],
    queryFn: () => api<any>("/api/admin/profile"),
  });
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDesc, setSeoDesc] = useState("");
  const [ogImageUrl, setOgImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setLogoUrl(profile.logoUrl ?? null);
      setSeoTitle(profile.seoTitle ?? "");
      setSeoDesc(profile.seoDesc ?? "");
      setOgImageUrl(profile.ogImageUrl ?? null);
    }
  }, [profile]);

  const saveSeo = useMutation({
    mutationFn: () =>
      api("/api/admin/profile", {
        method: "PUT",
        body: JSON.stringify({ ...profile, logoUrl, ogImageUrl, seoTitle, seoDesc }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "profile"] });
      qc.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Settings saved.");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Save failed"),
  });

  async function uploadFile(f: File, set: (url: string) => void) {
    const fd = new FormData();
    fd.append("file", f);
    const tok = getAccessToken();
    const res = await fetch(`${apiBaseUrl}/api/admin/upload`, {
      method: "POST",
      body: fd,
      headers: { Authorization: `Bearer ${tok}` },
    });
    if (!res.ok) {
      toast.error("Upload failed");
      return;
    }
    const json = await res.json();
    set(json.url);
    toast.success("Uploaded");
  }

  // password form
  const pwForm = useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema) });
  const changePw = useMutation({
    mutationFn: (v: ChangePasswordInput) =>
      api("/api/admin/change-password", { method: "POST", body: JSON.stringify(v) }),
    onSuccess: () => {
      toast.success("Password changed.");
      pwForm.reset();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Settings" subtitle="Logo, SEO, and account password." />

      <Card>
        <h2 className="font-display uppercase tracking-widest text-xs mb-4">Logo & OG image</h2>
        <div className="grid gap-4">
          <UploadField label="Logo" value={logoUrl} onUpload={(f) => uploadFile(f, setLogoUrl)} />
          <UploadField label="OG image" value={ogImageUrl} onUpload={(f) => uploadFile(f, setOgImageUrl)} />
        </div>
      </Card>

      <Card>
        <h2 className="font-display uppercase tracking-widest text-xs mb-4">SEO</h2>
        <div className="grid gap-3">
          <Field label="Page title">
            <input className={inputClass} value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
          </Field>
          <Field label="Description">
            <textarea
              rows={2}
              className={inputClass + " resize-y"}
              value={seoDesc}
              onChange={(e) => setSeoDesc(e.target.value)}
            />
          </Field>
          <Btn onClick={() => saveSeo.mutate()} disabled={saveSeo.isPending}>
            {saveSeo.isPending ? "Saving…" : "Save settings"}
          </Btn>
        </div>
      </Card>

      <Card>
        <h2 className="font-display uppercase tracking-widest text-xs mb-4">Change password</h2>
        <form
          onSubmit={pwForm.handleSubmit((v) => changePw.mutate(v))}
          className="grid gap-3"
        >
          <Field label="Current password">
            <input type="password" className={inputClass} {...pwForm.register("currentPassword")} />
          </Field>
          <Field label="New password">
            <input type="password" className={inputClass} {...pwForm.register("newPassword")} />
          </Field>
          <Btn type="submit" disabled={changePw.isPending}>
            {changePw.isPending ? "Changing…" : "Change password"}
          </Btn>
        </form>
      </Card>
    </div>
  );
}

function UploadField({
  label,
  value,
  onUpload,
}: {
  label: string;
  value: string | null;
  onUpload: (f: File) => void;
}) {
  const src = value
    ? value.startsWith("http")
      ? value
      : `${apiBaseUrl}${value}`
    : null;
  return (
    <div className="grid grid-cols-[120px_1fr] items-center gap-3">
      <div className="aspect-square w-[120px] bg-base border border-edge rounded grid place-items-center overflow-hidden">
        {src ? (
          <img src={src} className="w-full h-full object-contain" />
        ) : (
          <span className="text-xs text-white/30 uppercase tracking-widest">{label}</span>
        )}
      </div>
      <label className="btn-ghost cursor-pointer">
        <Upload className="w-4 h-4" />
        <span>Upload {label.toLowerCase()}</span>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])}
        />
      </label>
    </div>
  );
}
