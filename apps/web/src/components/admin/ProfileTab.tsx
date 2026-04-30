import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { profileSchema, type ProfileInput } from "@crazyfisher/shared";
import { api } from "@/lib/api";
import { Btn, Card, Field, PageHeader, inputClass } from "./AdminUI";

export function ProfileTab() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin", "profile"],
    queryFn: () => api<ProfileInput>("/api/admin/profile"),
  });
  const form = useForm<ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: data });
  useEffect(() => {
    if (data) form.reset(data);
  }, [data]);

  const save = useMutation({
    mutationFn: (values: ProfileInput) =>
      api<ProfileInput>("/api/admin/profile", {
        method: "PUT",
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "profile"] });
      qc.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Profile saved.");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Save failed"),
  });

  return (
    <div className="max-w-3xl">
      <PageHeader title="Profile" subtitle="The headline copy that runs the hero." />
      <Card>
        <form onSubmit={form.handleSubmit((v) => save.mutate(v))} className="grid gap-4">
          <Field label="Streamer name">
            <input {...form.register("name")} className={inputClass} />
          </Field>
          <Field label="Tagline">
            <input {...form.register("tagline")} className={inputClass} />
          </Field>
          <Field label="Hero quote">
            <textarea rows={3} {...form.register("heroQuote")} className={inputClass + " resize-y"} />
          </Field>
          <div className="grid md:grid-cols-3 gap-3">
            <Field label="Stat — primary">
              <input {...form.register("statPrimary")} className={inputClass} />
            </Field>
            <Field label="Stat — vibe">
              <input {...form.register("statVibe")} className={inputClass} />
            </Field>
            <Field label="Stat — drop">
              <input {...form.register("statDrop")} className={inputClass} />
            </Field>
          </div>
          <Btn type="submit" disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save profile"}
          </Btn>
        </form>
      </Card>
    </div>
  );
}
