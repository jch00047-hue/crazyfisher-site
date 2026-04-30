import { ExternalLink } from "lucide-react";
import { apiBaseUrl } from "@/lib/api";

type Product = {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
  price: number | null;
  productUrl: string | null;
};
type Shop = { isLive: boolean; primaryUrl: string | null; ctaLabel: string };

function resolveImg(src: string) {
  if (src.startsWith("http")) return src;
  return `${apiBaseUrl}${src}`;
}

export function Merch({ products, shop }: { products: Product[]; shop: Shop }) {
  const linkFor = (p: Product) =>
    shop.isLive ? p.productUrl ?? shop.primaryUrl ?? "#" : null;

  return (
    <section id="merch" className="py-24 noise relative">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-10 flex items-end justify-between flex-wrap gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-[.3em] text-toxic font-display">05 / Merch</div>
            <h2 className="mt-2 font-display font-black uppercase text-4xl md:text-6xl tracking-tight">
              The <span className="text-toxic">Drop</span>
            </h2>
          </div>
          {!shop.isLive && (
            <div className="text-xs uppercase tracking-[.25em] text-white/50 font-display border border-edge px-3 py-1.5">
              Shop launching soon
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {products.map((p) => {
            const url = linkFor(p);
            const Wrapper: any = url ? "a" : "div";
            const wrapperProps = url
              ? { href: url, target: "_blank", rel: "noopener noreferrer" }
              : {};
            return (
              <Wrapper key={p.id} {...wrapperProps} className="card-edge group block overflow-hidden">
                <div className="relative aspect-square bg-[#0a0a0a]">
                  <img
                    src={resolveImg(p.imageUrl)}
                    alt={p.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        "data:image/svg+xml;utf8," +
                        encodeURIComponent(
                          `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><rect width='400' height='400' fill='#0a0a0a'/><text x='200' y='210' fill='#39FF14' font-family='monospace' font-weight='900' font-size='48' text-anchor='middle'>${p.category.toUpperCase()}</text></svg>`
                        );
                    }}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {!shop.isLive && (
                    <div className="absolute top-3 right-3 -rotate-6 bg-toxic text-black font-display font-black uppercase text-[10px] tracking-widest px-3 py-1">
                      Coming Soon
                    </div>
                  )}
                </div>
                <div className="p-5 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase tracking-[.25em] text-white/40 font-display">
                      {p.category}
                    </div>
                    <div className="font-display font-bold uppercase">{p.name}</div>
                  </div>
                  <div className="text-right">
                    {p.price != null && (
                      <div className="font-display font-bold text-toxic">${p.price.toFixed(2)}</div>
                    )}
                    {url && (
                      <ExternalLink className="w-4 h-4 ml-auto mt-1 text-white/50 group-hover:text-toxic transition-colors" />
                    )}
                  </div>
                </div>
              </Wrapper>
            );
          })}
        </div>

        {shop.isLive && shop.primaryUrl && (
          <div className="mt-12 text-center">
            <a href={shop.primaryUrl} target="_blank" rel="noopener noreferrer" className="btn-toxic !text-xl !px-10 !py-5">
              {shop.ctaLabel}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
