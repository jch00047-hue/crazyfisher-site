import { useState } from "react";
import { toast } from "sonner";
import { Mail } from "lucide-react";
import { api } from "@/lib/api";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api("/api/public/subscribers", {
        method: "POST",
        body: JSON.stringify({ email, source: "landing" }),
      });
      toast.success("You're on the list. See you live.");
      setEmail("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't subscribe");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="alerts" className="py-24 noise relative">
      <div className="mx-auto max-w-3xl px-5 text-center">
        <Mail className="w-10 h-10 mx-auto text-toxic mb-4" />
        <div className="text-[10px] uppercase tracking-[.3em] text-toxic font-display">06 / Alerts</div>
        <h2 className="mt-2 font-display font-black uppercase text-4xl md:text-5xl tracking-tight">
          Get the <span className="text-toxic">drop</span> first
        </h2>
        <p className="mt-3 text-white/60 max-w-md mx-auto">
          Stream alerts. Merch drops. Zero spam. Pinky promise.
        </p>
        <form onSubmit={submit} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            className="flex-1 px-5 py-3 rounded bg-surface border border-edge focus:border-toxic outline-none transition-colors"
          />
          <button type="submit" disabled={loading} className="btn-toxic disabled:opacity-50">
            {loading ? "Sending…" : "Get Alerts"}
          </button>
        </form>
      </div>
    </section>
  );
}
