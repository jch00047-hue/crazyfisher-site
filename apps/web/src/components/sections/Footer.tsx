import { Facebook, Twitch, Youtube, Instagram } from "lucide-react";
import { Logo } from "@/components/Logo";

const iconFor: Record<string, React.ComponentType<{ className?: string }>> = {
  facebook: Facebook,
  twitch: Twitch,
  youtube: Youtube,
  instagram: Instagram,
};

export function Footer({
  links,
}: {
  links: { platform: string; url: string }[];
}) {
  return (
    <footer className="relative pt-20 pb-0 border-t border-edge bg-[#040404] overflow-hidden">
      <div className="mx-auto max-w-7xl px-5 grid md:grid-cols-3 gap-12">
        <div>
          <Logo size={56} />
          <p className="mt-4 text-white/50 text-sm max-w-xs">
            CrazyFisher — toxic-green gaming, fish-skeleton energy. Catch me live on FB Gaming.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 self-center text-sm font-display uppercase tracking-[.18em]">
          <button
            onClick={() => document.getElementById("platforms")?.scrollIntoView({ behavior: "smooth" })}
            className="text-left text-white/70 hover:text-toxic transition-colors"
          >
            Platforms
          </button>
          <button
            onClick={() => document.getElementById("schedule")?.scrollIntoView({ behavior: "smooth" })}
            className="text-left text-white/70 hover:text-toxic transition-colors"
          >
            Schedule
          </button>
          <button
            onClick={() => document.getElementById("merch")?.scrollIntoView({ behavior: "smooth" })}
            className="text-left text-white/70 hover:text-toxic transition-colors"
          >
            Merch
          </button>
          <button
            onClick={() => document.getElementById("alerts")?.scrollIntoView({ behavior: "smooth" })}
            className="text-left text-white/70 hover:text-toxic transition-colors"
          >
            Alerts
          </button>
        </div>
        <div className="md:justify-self-end">
          <div className="text-[10px] uppercase tracking-[.3em] text-white/40 font-display mb-3">Follow</div>
          <div className="flex gap-3">
            {links.map((l) => {
              const Icon = iconFor[l.platform];
              if (!Icon) return null;
              return (
                <a
                  key={l.platform}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 grid place-items-center border border-edge rounded hover:border-toxic hover:text-toxic transition-colors"
                  aria-label={l.platform}
                >
                  <Icon className="w-5 h-5" />
                </a>
              );
            })}
          </div>
          <p className="mt-8 text-xs text-white/40">
            © {new Date().getFullYear()} CrazyFisher. All rights reserved.
          </p>
        </div>
      </div>
      <div className="mt-12 select-none pointer-events-none">
        <div className="font-display font-black uppercase text-stroke-toxic text-[clamp(5rem,18vw,16rem)] leading-[.8] whitespace-nowrap text-center -mb-4">
          CRAZYFISHER
        </div>
      </div>
    </footer>
  );
}
