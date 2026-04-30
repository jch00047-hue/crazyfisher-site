import { Facebook, Twitch, Youtube, Instagram, MessageSquare, ExternalLink } from "lucide-react";

const meta: Record<string, { label: string; accent: string; icon: React.ComponentType<React.SVGProps<SVGSVGElement>> }> = {
  facebook: { label: "FB Gaming", accent: "#1877F2", icon: Facebook },
  twitch: { label: "Twitch", accent: "#9146FF", icon: Twitch },
  youtube: { label: "YouTube", accent: "#FF0033", icon: Youtube },
  instagram: { label: "Instagram", accent: "#E1306C", icon: Instagram },
  discord: { label: "Discord", accent: "#5865F2", icon: MessageSquare },
};

export function Platforms({
  links,
  isLive,
}: {
  links: { platform: string; url: string; liveOverride: boolean }[];
  isLive: boolean;
}) {
  const fb = links.find((l) => l.platform === "facebook");
  const others = links.filter((l) => l.platform !== "facebook");

  return (
    <section id="platforms" className="relative py-24 noise">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-12 flex items-end justify-between flex-wrap gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-[.3em] text-toxic font-display">
              01 / Platforms
            </div>
            <h2 className="mt-2 font-display font-black uppercase text-4xl md:text-6xl tracking-tight">
              Where I <span className="text-toxic">Live</span>
            </h2>
          </div>
          <p className="max-w-md text-white/60">
            Primary stream is FB Gaming. Catch repeats and shorts on the others.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[180px]">
          {fb && <FeatureCard link={fb} isLive={isLive} />}
          {others.map((l) => (
            <SmallCard key={l.platform} link={l} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  link,
  isLive,
}: {
  link: { platform: string; url: string };
  isLive: boolean;
}) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative col-span-2 row-span-2 card-edge overflow-hidden"
      style={{
        backgroundImage:
          "linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,.95) 100%), radial-gradient(circle at 30% 20%, rgba(24,119,242,.4), transparent 60%)",
      }}
    >
      <div className="absolute inset-0 bg-[#1877F2]/5 group-hover:bg-[#1877F2]/15 transition-colors" />
      {isLive && (
        <div className="absolute top-5 left-5 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/90 backdrop-blur">
          <span className="w-2 h-2 rounded-full bg-white animate-livepulse" />
          <span className="text-[10px] font-display uppercase tracking-widest text-white">Live</span>
        </div>
      )}
      <div className="absolute bottom-0 left-0 right-0 p-8">
        <Facebook className="w-12 h-12 text-[#1877F2] mb-3" />
        <div className="text-[10px] uppercase tracking-[.3em] text-white/50 font-display">Primary</div>
        <h3 className="mt-1 font-display font-black uppercase text-3xl md:text-5xl">FB Gaming</h3>
        <p className="mt-2 text-white/60 text-sm max-w-md">
          Tap in for ranked sessions, late-night drops, and viewer games every weeknight.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 text-toxic font-display uppercase text-xs tracking-widest">
          Watch live <ExternalLink className="w-3.5 h-3.5" />
        </div>
      </div>
    </a>
  );
}

function SmallCard({ link }: { link: { platform: string; url: string } }) {
  const m = meta[link.platform];
  if (!m) return null;
  const Icon = m.icon;
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative card-edge overflow-hidden p-6 flex flex-col justify-between"
    >
      <div
        className="absolute -top-12 -right-12 w-40 h-40 rounded-full opacity-30 group-hover:opacity-60 transition-opacity blur-2xl"
        style={{ background: m.accent }}
      />
      <Icon className="w-9 h-9 relative z-10" style={{ color: m.accent }} />
      <div className="relative z-10">
        <div className="text-[10px] uppercase tracking-[.25em] text-white/40 font-display">Follow</div>
        <h3 className="mt-1 font-display font-black uppercase text-xl">{m.label}</h3>
        <div className="mt-2 inline-flex items-center gap-1.5 text-toxic font-display uppercase text-[10px] tracking-[.2em]">
          Open <ExternalLink className="w-3 h-3" />
        </div>
      </div>
    </a>
  );
}
