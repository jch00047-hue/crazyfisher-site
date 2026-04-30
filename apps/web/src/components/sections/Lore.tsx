import lorePortrait from "@/assets/site-lore-portrait.png";

export function Lore() {
  return (
    <section id="lore" className="relative py-24 border-y border-edge overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_30%_50%,rgba(57,255,20,.08),transparent_60%)]" />
      <div className="absolute inset-0 -z-10 noise opacity-[.6]" />

      <div className="mx-auto max-w-7xl px-5 grid lg:grid-cols-12 gap-10 items-center">
        {/* Portrait */}
        <div className="lg:col-span-5 order-2 lg:order-1 animate-fadeup">
          <div className="relative">
            <div className="absolute -inset-4 bg-toxic/15 blur-3xl -z-10" />
            <div className="relative rounded-xl overflow-hidden border border-edge">
              <img
                src={lorePortrait}
                alt="CrazyFisher in profile — three-eyed killface"
                className="w-full h-auto block"
                loading="lazy"
              />
              {/* Corner stamp */}
              <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                <div className="px-2 py-1 bg-black/80 border border-toxic/50 rounded">
                  <div className="text-[9px] font-display uppercase tracking-[.25em] text-toxic">
                    Subject 18 / Origin
                  </div>
                </div>
                <div className="px-2 py-1 bg-black/80 border border-bone/40 rounded">
                  <div className="text-[9px] font-display uppercase tracking-[.25em] text-bone">
                    Classified
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lore copy */}
        <div className="lg:col-span-7 order-1 lg:order-2 animate-fadeup">
          <div className="text-[10px] font-display uppercase tracking-[.35em] text-toxic mb-4">
            // Mission Brief
          </div>
          <h2 className="font-display font-black uppercase tracking-tight leading-[0.9] text-4xl md:text-5xl lg:text-6xl">
            <span className="text-white">Stealth Variant.</span>{" "}
            <span className="text-toxic">Hellspawn Protocol.</span>
          </h2>

          <div className="mt-8 space-y-5 text-white/80 max-w-2xl text-base md:text-lg leading-relaxed">
            <p>
              <span className="font-display font-bold text-bone">Operator: Julio Hernandez.</span>{" "}
              Army Staff Sergeant. Public Affairs NCO. Father. By day — uniform pressed, comms
              clean. By night — the comms go dark and{" "}
              <span className="text-toxic font-display font-bold">CrazyFisher</span> wakes up.
            </p>
            <p>
              The trifocal visor goes on. Sam Fisher quiet. Hellspawn loud. A stealth-variant ghost
              with a fish-skeleton tag, hunting raids in Tarkov, holding sites in Siege, breaking
              defenses in Madden, finishing fatalities in MK. Real tactics. Real talk.
            </p>
            <p className="text-white/60 italic font-display tracking-wide text-sm">
              “If you see three green lights in the smoke, it's already too late.”
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl">
            {[
              { k: "Class", v: "Stealth" },
              { k: "Variant", v: "Hellspawn" },
              { k: "Setup", v: "PC + Xbox" },
              { k: "Status", v: "Active" },
            ].map(({ k, v }) => (
              <div key={k} className="card-edge px-3 py-3">
                <div className="text-[9px] uppercase tracking-[.25em] text-white/40 font-display">
                  {k}
                </div>
                <div className="mt-1 font-display font-bold text-toxic uppercase tracking-wider text-sm">
                  {v}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
