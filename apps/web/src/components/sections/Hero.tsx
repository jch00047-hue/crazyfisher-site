import killfacePortrait from "@/assets/killface-color.jpg";
import heroBg from "@/assets/site-hero-bg.png";

export function Hero(props: {
  isLive: boolean;
  tagline: string;
  heroQuote: string;
  watchUrl: string;
  statPrimary: string;
  statVibe: string;
  statDrop: string;
}) {
  return (
    <section className="relative pt-32 pb-20 noise overflow-hidden border-b border-edge">
      {/* Atmospheric backplate */}
      <div
        className="absolute inset-0 -z-10 bg-cover bg-center opacity-40"
        style={{ backgroundImage: `url(${heroBg})` }}
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/70 via-black/40 to-black" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_40%,rgba(57,255,20,.12),transparent_55%)]" />

      <div className="relative mx-auto max-w-7xl px-5 grid lg:grid-cols-12 gap-10 items-center">
        {/* Left: text */}
        <div className="lg:col-span-7 animate-fadeup">
          {props.isLive ? (
            <div className="inline-flex items-center gap-2 mb-6 px-4 py-1.5 rounded-full border border-red-500/40 bg-red-500/10 backdrop-blur">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-livepulse" />
              <span className="text-xs font-display uppercase tracking-[.2em] text-red-300">
                Streaming Now on FB Gaming
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 mb-6 px-4 py-1.5 rounded-full border border-edge bg-surface/60 backdrop-blur">
              <span className="w-2 h-2 rounded-full bg-toxic/60" />
              <span className="text-[10px] font-display uppercase tracking-[.3em] text-white/60">
                Stealth Variant · Hellspawn Protocol
              </span>
            </div>
          )}

          <h1 className="font-display font-black uppercase tracking-tight leading-[0.82] text-[clamp(3rem,10vw,8rem)]">
            <span className="block text-white">CRAZY</span>
            <span className="block text-toxic [text-shadow:0_0_30px_rgba(57,255,20,.45)]">
              FISHER
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base md:text-lg text-white/75 leading-relaxed">
            {props.tagline}
          </p>
          <p className="mt-3 max-w-lg text-sm text-bone/80 italic font-display tracking-wide">
            “{props.heroQuote}”
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={props.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-toxic"
            >
              Watch Live on FB Gaming
            </a>
            <button
              onClick={() =>
                document.getElementById("platforms")?.scrollIntoView({ behavior: "smooth" })
              }
              className="btn-ghost"
            >
              All Platforms
            </button>
            <button
              onClick={() =>
                document.getElementById("merch")?.scrollIntoView({ behavior: "smooth" })
              }
              className="btn-ghost"
            >
              Merch
            </button>
          </div>

          <div className="mt-12 grid grid-cols-3 max-w-xl border-t border-edge">
            {[
              ["Primary", props.statPrimary],
              ["Variant", props.statVibe],
              ["Drop", props.statDrop],
            ].map(([k, v]) => (
              <div key={k} className="border-r last:border-r-0 border-edge px-4 py-5">
                <div className="text-[10px] uppercase tracking-[.25em] text-white/40 font-display">
                  {k}
                </div>
                <div className="mt-1 font-display font-bold text-toxic uppercase tracking-wider text-sm">
                  {v}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: killface portrait */}
        <div className="lg:col-span-5 relative animate-fadeup">
          <div className="absolute -inset-6 bg-toxic/10 blur-3xl -z-10" />
          <div className="relative rounded-2xl overflow-hidden border border-edge shadow-[0_0_60px_rgba(57,255,20,.18)]">
            <img
              src={killfacePortrait}
              alt="CrazyFisher killface — trifocal hellspawn variant"
              className="w-full h-auto block"
              loading="eager"
            />
            {/* Stamp overlay */}
            <div className="absolute top-3 left-3 px-2 py-1 bg-black/70 border border-toxic/50 rounded">
              <div className="text-[9px] font-display uppercase tracking-[.25em] text-toxic">
                CF-001 / Stealth Variant
              </div>
            </div>
            <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/70 border border-bone/40 rounded">
              <div className="text-[9px] font-display uppercase tracking-[.25em] text-bone">
                Hellspawn Protocol
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
