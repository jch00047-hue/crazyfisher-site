import { Facebook, Users, Heart, ExternalLink } from "lucide-react";

export function Spotlight({ fbUrl }: { fbUrl: string }) {
  return (
    <section className="py-24 noise relative">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-10 flex items-end justify-between flex-wrap gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-[.3em] text-toxic font-display">03 / Spotlight</div>
            <h2 className="mt-2 font-display font-black uppercase text-4xl md:text-5xl tracking-tight">
              FB Gaming <span className="text-toxic">Spotlight</span>
            </h2>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <a
            href={fbUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="card-edge md:col-span-2 p-10 flex flex-col justify-between min-h-[280px] relative overflow-hidden group"
          >
            <div className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full bg-[#1877F2]/30 blur-3xl group-hover:bg-[#1877F2]/40 transition-colors" />
            <Facebook className="w-12 h-12 text-[#1877F2] relative z-10" />
            <div className="relative z-10">
              <div className="text-[10px] uppercase tracking-[.25em] text-white/40 font-display">Now</div>
              <h3 className="mt-1 font-display font-black uppercase text-3xl md:text-5xl leading-[0.9]">
                Jump into the stream<br />
                Tap in. <span className="text-toxic">Watch me cook.</span>
              </h3>
              <div className="mt-6 inline-flex items-center gap-2 text-toxic font-display uppercase text-xs tracking-widest">
                Open FB Gaming <ExternalLink className="w-3.5 h-3.5" />
              </div>
            </div>
          </a>

          <div className="grid gap-4">
            <div className="card-edge p-6 flex flex-col justify-between">
              <Users className="w-8 h-8 text-toxic" />
              <div>
                <div className="text-[10px] uppercase tracking-[.25em] text-white/40 font-display">Community</div>
                <h4 className="mt-1 font-display font-bold uppercase text-lg">Join the chat</h4>
                <p className="mt-1 text-sm text-white/60">Live emotes, raids, and viewer games every stream.</p>
              </div>
            </div>
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="card-edge p-6 flex flex-col justify-between"
            >
              <Heart className="w-8 h-8 text-toxic" />
              <div>
                <div className="text-[10px] uppercase tracking-[.25em] text-white/40 font-display">Follow</div>
                <h4 className="mt-1 font-display font-bold uppercase text-lg">One-click follow</h4>
                <p className="mt-1 text-sm text-white/60">Get pinged the moment I go live on FB Gaming.</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
