import { cn } from "@/lib/utils";

export function ScheduleSection({
  schedule,
}: {
  schedule: { id: number; day: string; time: string; label: string; live: boolean }[];
}) {
  return (
    <section id="schedule" className="py-24 border-t border-edge">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-10">
          <div className="text-[10px] uppercase tracking-[.3em] text-toxic font-display">04 / Schedule</div>
          <h2 className="mt-2 font-display font-black uppercase text-4xl md:text-6xl tracking-tight">
            Stream <span className="text-toxic">Schedule</span>
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
          {schedule.map((s) => (
            <div
              key={s.id}
              className={cn(
                "card-edge p-5 flex flex-col gap-2",
                s.live ? "border-toxic/40 hover:border-toxic" : "opacity-50"
              )}
            >
              <div className="text-[10px] uppercase tracking-[.25em] text-white/50 font-display">{s.day}</div>
              <div className={cn("font-display font-bold text-lg", s.live ? "text-toxic" : "text-white/70")}>
                {s.time}
              </div>
              <div className="text-sm text-white/60">{s.label}</div>
              <div className="mt-auto pt-3 border-t border-edge text-[10px] uppercase tracking-[.2em] font-display">
                {s.live ? <span className="text-toxic">● Live</span> : <span className="text-white/40">Off</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
