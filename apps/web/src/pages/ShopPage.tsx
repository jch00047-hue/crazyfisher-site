import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { ShoppingBag, AlertTriangle } from "lucide-react"
import { api } from "@/lib/api"
import { useCartStore, cartCount } from "@/stores/cartStore"
import { CartDrawer } from "@/components/CartDrawer"

interface MerchVariant {
  id: string
  name: string
  size: string
  color: string
  retailPrice: number
  imageUrl: string
  inStock: boolean
}

interface MerchProduct {
  id: string
  title: string
  slug: string
  description: string
  basePrice: number
  thumbnailUrl: string
  currency: string
  variants: MerchVariant[]
}

export function ShopPage() {
  const { data: products, isLoading, error } = useQuery<MerchProduct[]>({
    queryKey: ["shop-products"],
    queryFn: () => api("/api/shop/products"),
  })

  const { openCart } = useCartStore()
  const lines = useCartStore((s) => s.lines)
  const count = cartCount(lines)

  return (
    <div className="min-h-screen bg-base">
      {/* Nav bar */}
      <header className="glass sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between">
          <Link to="/" className="font-display text-sm uppercase tracking-widest hover:text-toxic transition-colors">
            ← CrazyFisher
          </Link>
          <button
            onClick={openCart}
            className="relative flex items-center gap-2 text-sm font-display uppercase tracking-widest hover:text-toxic transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            Cart
            {count > 0 && (
              <span className="absolute -top-2 -right-3 bg-toxic text-black text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center font-display">
                {count}
              </span>
            )}
          </button>
        </div>
      </header>

      <CartDrawer />

      <main className="max-w-6xl mx-auto px-5 py-14">
        {/* Hero */}
        <div className="mb-14">
          <p className="text-toxic font-display text-xs tracking-[.3em] uppercase mb-2">Official Drop</p>
          <h1 className="font-display font-black uppercase text-5xl md:text-7xl tracking-tighter leading-none">
            CF<span className="text-stroke-toxic">Merch</span>
          </h1>
          <p className="text-white/50 mt-4 max-w-md">
            CrazyFisher gear — built for operators. Print-on-demand. Ships in 5–10 business days.
          </p>
        </div>

        {isLoading && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-square bg-white/5 rounded animate-pulse" />
            ))}
          </div>
        )}

        {error && (
          <div className="flex items-center gap-3 p-5 border border-red-500/30 rounded bg-red-500/10">
            <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <p className="text-red-400 text-sm">
              {error instanceof Error ? error.message : "Failed to load products"}
            </p>
          </div>
        )}

        {products && products.length === 0 && (
          <div className="text-center py-24 text-white/30">
            <ShoppingBag className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="font-display uppercase tracking-widest">Shop coming soon</p>
          </div>
        )}

        {products && products.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function ProductCard({ product }: { product: MerchProduct }) {
  return (
    <Link
      to={`/shop/${product.slug}`}
      className="card-edge group flex flex-col overflow-hidden"
    >
      <div className="aspect-square overflow-hidden bg-[#111]">
        {product.thumbnailUrl ? (
          <img
            src={product.thumbnailUrl}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/10">
            <ShoppingBag className="w-12 h-12" />
          </div>
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <h2 className="font-display font-bold text-sm uppercase tracking-wide leading-tight flex-1">
          {product.title}
        </h2>
        <p className="text-toxic font-display text-sm mt-2">
          from ${product.basePrice.toFixed(2)}
        </p>
        <p className="text-[11px] text-white/40 mt-1 uppercase tracking-widest">
          {product.variants.length} option{product.variants.length !== 1 ? "s" : ""}
        </p>
      </div>
    </Link>
  )
}
