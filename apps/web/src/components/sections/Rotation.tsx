export function Rotation({ games }: { games: { id: string; name: string; tag: string }[] }) {
  return (
    <section className="py-24 border-t border-edge">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-10">
          <div className="text-[10px] uppercase tracking-[.3em] text-toxic font-display">02 / Rotation</div>
          <h2 className="mt-2 font-display font-black uppercase text-4xl md:text-6xl tracking-tight">
            The <span className="text-toxic">Rotation</span>
          </h2>
        </div>
        <div className="flex flex-wrap gap-3">
          {games.map((g) => (
            <div
              key={g.id}
              className="group inline-flex items-center gap-3 px-5 py-3 rounded-full border border-edge bg-surface hover:border-toxic transition-colors"
            >
              <span className="font-display font-bold uppercase tracking-wide text-sm">{g.name}</span>
              <span className="text-[10px] uppercase tracking-[.2em] text-toxic font-display">
                {g.tag}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
