import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex items-end justify-between flex-wrap gap-3">
      <div>
        <h1 className="font-display font-black uppercase text-3xl tracking-tight">{title}</h1>
        {subtitle && <p className="text-white/50 mt-1 text-sm">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("border border-edge bg-surface rounded p-6", className)}>{children}</div>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-[10px] uppercase tracking-[.25em] text-white/50 font-display">
        {label}
      </span>
      <div className="mt-1">{children}</div>
      {hint && <span className="text-xs text-white/40 mt-1 block">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full px-4 py-2.5 rounded bg-base border border-edge focus:border-toxic outline-none text-sm";

export function Btn({
  variant = "toxic",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "toxic" | "ghost" | "danger" }) {
  return (
    <button
      {...props}
      className={cn(
        variant === "toxic" && "btn-toxic",
        variant === "ghost" && "btn-ghost",
        variant === "danger" &&
          "inline-flex items-center gap-2 px-4 py-2 rounded border border-red-500/40 text-red-400 hover:bg-red-500/10 font-display uppercase text-xs tracking-widest transition-colors",
        className
      )}
    />
  );
}
