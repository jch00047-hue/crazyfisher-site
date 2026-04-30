import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { loginSchema, type LoginInput } from "@crazyfisher/shared";
import { api, setAccessToken } from "@/lib/api";
import { Logo } from "@/components/Logo";

export function AdminLogin() {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginInput) {
    setLoading(true);
    try {
      const res = await api<{ accessToken: string; refreshToken: string }>(
        "/api/auth/login",
        { method: "POST", body: JSON.stringify(values), auth: false }
      );
      setAccessToken(res.accessToken);
      sessionStorage.setItem("cf_refresh_token", res.refreshToken);
      toast.success("Welcome back, CrazyFisher.");
      nav("/admin");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center px-5 noise">
      <div className="card-edge p-10 w-full max-w-md">
        <div className="flex justify-center"><Logo size={64} glow /></div>
        <h1 className="mt-4 font-display font-black uppercase text-2xl text-center">
          <span className="text-white">Crazy</span><span className="text-toxic">Fisher</span> Admin
        </h1>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
          <div>
            <label className="text-[10px] uppercase tracking-[.25em] text-white/50 font-display">Email</label>
            <input
              type="email"
              {...register("email")}
              className="mt-1 w-full px-4 py-3 rounded bg-base border border-edge focus:border-toxic outline-none"
            />
            {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-[.25em] text-white/50 font-display">Password</label>
            <input
              type="password"
              {...register("password")}
              className="mt-1 w-full px-4 py-3 rounded bg-base border border-edge focus:border-toxic outline-none"
            />
            {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
          </div>
          <button type="submit" disabled={loading} className="btn-toxic w-full justify-center">
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="mt-6 text-xs text-white/40 text-center">
          Admin seeded from <code>ADMIN_EMAIL</code> + <code>ADMIN_PASSWORD</code> on first run.
        </p>
      </div>
    </div>
  );
}
