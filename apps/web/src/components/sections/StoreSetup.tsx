import { ExternalLink, ShoppingBag, Package, Globe } from "lucide-react";

export function StoreSetup() {
  return (
    <section className="py-20 border-t border-edge bg-[#070707]">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-8">
          <div className="text-[10px] uppercase tracking-[.3em] text-toxic font-display">Setup / Admin Only</div>
          <h2 className="mt-2 font-display font-black uppercase text-2xl md:text-4xl tracking-tight">
            Wire up the <span className="text-toxic">storefront</span>
          </h2>
          <p className="mt-2 text-white/50 max-w-xl text-sm">
            Pick one of these and paste the URL into Admin → Shop Settings.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="card-edge p-6 relative">
            <div className="absolute top-3 right-3 text-[9px] uppercase tracking-[.25em] text-toxic font-display border border-toxic/40 px-2 py-0.5">
              Recommended
            </div>
            <ShoppingBag className="w-8 h-8 text-toxic" />
            <h3 className="mt-3 font-display font-black uppercase text-lg">Fourthwall</h3>
            <p className="mt-2 text-sm text-white/60">
              Free creator shop with built-in print-on-demand. Fastest path for streamers.
            </p>
            <a
              href="https://fourthwall.com/sign-up"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-toxic font-display uppercase text-xs tracking-widest"
            >
              Start free <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="card-edge p-6">
            <Package className="w-8 h-8 text-toxic" />
            <h3 className="mt-3 font-display font-black uppercase text-lg">Printful + Shopify</h3>
            <p className="mt-2 text-sm text-white/60">
              Bigger catalog, more control, custom domain. ~$29/mo Shopify + free Printful app.
            </p>
            <a
              href="https://shopify.com"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-toxic font-display uppercase text-xs tracking-widest"
            >
              Open Shopify <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="card-edge p-6">
            <Globe className="w-8 h-8 text-toxic" />
            <h3 className="mt-3 font-display font-black uppercase text-lg">Printful Direct</h3>
            <p className="mt-2 text-sm text-white/60">
              Standalone Printful storefront for $9/mo. Bargain solo option.
            </p>
            <a
              href="https://www.printful.com/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-toxic font-display uppercase text-xs tracking-widest"
            >
              Printful dashboard <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
