export function Marquee() {
  const text = "CRAZYFISHER // LIVE NOW // TOXIC GAMING // FB STREAMS // ";
  const block = text.repeat(6);
  return (
    <section className="relative py-10 border-y border-edge overflow-hidden bg-[#070707]">
      <div className="flex whitespace-nowrap animate-marquee will-change-transform">
        <div className="flex shrink-0">
          <span className="font-display font-black uppercase text-stroke-white text-[clamp(3rem,10vw,8rem)] leading-none px-4">
            {block}
          </span>
          <span className="font-display font-black uppercase text-stroke-toxic text-[clamp(3rem,10vw,8rem)] leading-none px-4">
            {block}
          </span>
        </div>
      </div>
    </section>
  );
}
