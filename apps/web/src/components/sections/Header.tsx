import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";

export function Header({ watchUrl }: { watchUrl: string }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all",
        scrolled ? "glass" : "bg-transparent"
      )}
    >
      <div className="mx-auto max-w-7xl flex items-center justify-between px-5 py-3">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-3"
        >
          <Logo size={40} />
          <span className="font-display text-sm tracking-[.2em] uppercase">
            <span className="text-white">Crazy</span>
            <span className="text-toxic">Fisher</span>
          </span>
        </button>
        <nav className="hidden md:flex items-center gap-8 text-xs font-display tracking-[.18em] uppercase">
          <button onClick={() => scrollTo("platforms")} className="hover:text-toxic transition-colors">Platforms</button>
          <button onClick={() => scrollTo("schedule")} className="hover:text-toxic transition-colors">Schedule</button>
          <a href="/shop" className="hover:text-toxic transition-colors">Shop</a>
          <button onClick={() => scrollTo("alerts")} className="hover:text-toxic transition-colors">Alerts</button>
        </nav>
        <a href={watchUrl} target="_blank" rel="noopener noreferrer" className="btn-toxic">
          Watch Live
        </a>
      </div>
    </header>
  );
}
