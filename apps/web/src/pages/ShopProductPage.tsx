import { useState } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ShoppingBag, ChevronLeft, AlertTriangle, Check } from "lucide-react"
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

export function ShopProductPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()

  const { data: product, isLoading, error } = useQuery<MerchProduct>({
    queryKey: ["shop-product", slug],
    queryFn: () => api(`/api/shop/products/${slug}`),
    enabled: !!slug,
    retry: (count, err) => {
      if (err instanceof Error && err.message.includes("not found")) return false
      return count < 2
    },
  })

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null)
  const [added, setAdded] = useState(false)

  const { addItem, openCart } = useCartStore()
  const lines = useCartStore((s) => s.lines)
  const count = cartCount(lines)

  const selectedVariant = product?.variants.find((v) => v.id === selectedVariantId)

  // Group variants by size (for size picker) and color
  const sizes = [...new Set(product?.variants.map((v) => v.size).filter(Boolean) ?? [])]
  const colors = [...new Set(product?.variants.map((v) => v.color).filter(Boolean) ?? [])]
  const hasSizes = sizes.length > 0 && !(sizes.length === 1 && sizes[0] === "One Size")

  function handleAddToCart() {
    if (!selectedVariant || !product) return
    addItem({
      id: selectedVariant.id,
      name: selectedVariant.name,
      size: selectedVariant.size,
      color: selectedVariant.color,
      retailPrice: selectedVariant.retailPrice,
      imageUrl: selectedVariant.imageUrl || product.thumbnailUrl,
      productTitle: product.title,
      productSlug: product.slug,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="min-h-screen bg-base">
      {/* Nav */}
      <header className="glass sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between">
          <Link
            to="/shop"
            className="flex items-center gap-1 text-sm font-display uppercase tracking-widest hover:text-toxic transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Shop
          </Link>
          <button
            onClick={openCart}
            className="relative flex items-center gap-2 text-sm font-display uppercase tracking-widest hover:text-toxic transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            Cart
            {count > 0 && (
              <span className="absolute -top-2 -right-3 bg-toxic text-black text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {count}
              </span>
            )}
          </button>
        </div>
      </header>

      <CartDrawer />

      <main className="max-w-6xl mx-auto px-5 py-12">
        {isLoading && (
          <div className="grid md:grid-cols-2 gap-10">
            <div className="aspect-square bg-white/5 rounded animate-pulse" />
            <div className="space-y-4">
              <div className="h-8 w-2/3 bg-white/5 rounded animate-pulse" />
              <div className="h-4 w-1/3 bg-white/5 rounded animate-pulse" />
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-3 p-5 border border-red-500/30 rounded bg-red-500/10 max-w-md">
            <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <div>
              <p className="text-red-400 text-sm">Product not found</p>
              <button
                onClick={() => navigate("/shop")}
                className="text-xs text-white/50 hover:text-white mt-1 underline"
              >
                Back to shop
              </button>
            </div>
          </div>
        )}

        {product && (
          <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
            {/* Image */}
            <div className="aspect-square overflow-hidden rounded bg-[#111] border border-edge">
              {selectedVariant?.imageUrl || product.thumbnailUrl ? (
                <img
                  src={selectedVariant?.imageUrl || product.thumbnailUrl}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white/10">
                  <ShoppingBag className="w-24 h-24" />
                </div>
              )}
            </div>

            {/* Details */}
            <div className="flex flex-col">
              <div className="mb-2">
                <Link to="/shop" className="text-xs text-white/40 hover:text-toxic uppercase tracking-widest font-display">
                  Shop
                </Link>
              </div>

              <h1 className="font-display font-black uppercase text-3xl md:text-4xl tracking-tight leading-tight">
                {product.title}
              </h1>

              <p className="text-toxic font-display text-2xl mt-3">
                ${(selectedVariant?.retailPrice ?? product.basePrice).toFixed(2)}
              </p>

              {product.description && (
                <p className="text-white/60 mt-4 text-sm leading-relaxed">{product.description}</p>
              )}

              <div className="mt-6 space-y-5">
                {/* Color picker (if multiple) */}
                {colors.length > 1 && (
                  <div>
                    <p className="text-[10px] uppercase tracking-[.25em] text-white/50 font-display mb-2">Color</p>
                    <div className="flex flex-wrap gap-2">
                      {colors.map((color) => {
                        const v = product.variants.find(
                          (vr) =>
                            vr.color === color &&
                            (!selectedVariant || vr.size === selectedVariant.size)
                        )
                        const selected = selectedVariant?.color === color
                        return (
                          <button
                            key={color}
                            onClick={() => v && setSelectedVariantId(v.id)}
                            className={`px-3 py-1.5 rounded border text-xs font-display uppercase tracking-wide transition-colors ${
                              selected
                                ? "border-toxic text-toxic bg-toxic/10"
                                : "border-edge text-white/70 hover:border-white/40"
                            }`}
                          >
                            {color}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Size picker */}
                {hasSizes && (
                  <div>
                    <p className="text-[10px] uppercase tracking-[.25em] text-white/50 font-display mb-2">Size</p>
                    <div className="flex flex-wrap gap-2">
                      {sizes.map((size) => {
                        const v = product.variants.find(
                          (vr) =>
                            vr.size === size &&
                            (!selectedVariant?.color || vr.color === selectedVariant.color)
                        )
                        const outOfStock = v ? !v.inStock : false
                        const selected = selectedVariant?.size === size
                        return (
                          <button
                            key={size}
                            onClick={() => v && !outOfStock && setSelectedVariantId(v.id)}
                            disabled={outOfStock || !v}
                            className={`w-14 h-10 rounded border text-sm font-display uppercase tracking-wide transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${
                              selected
                                ? "border-toxic text-toxic bg-toxic/10"
                                : "border-edge text-white/70 hover:border-white/40"
                            }`}
                          >
                            {size}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* One-size: auto-select */}
                {!hasSizes && product.variants.length > 0 && !selectedVariantId && (
                  <button
                    className="hidden"
                    ref={(el) => {
                      if (el && !selectedVariantId) setSelectedVariantId(product.variants[0].id)
                    }}
                  />
                )}

                {/* Add to cart */}
                <button
                  onClick={handleAddToCart}
                  disabled={!selectedVariant || !selectedVariant.inStock}
                  className="btn-toxic w-full justify-center disabled:opacity-40 disabled:cursor-not-allowed mt-2"
                >
                  {added ? (
                    <>
                      <Check className="w-4 h-4" /> Added!
                    </>
                  ) : !selectedVariant ? (
                    "Select a size"
                  ) : !selectedVariant.inStock ? (
                    "Out of stock"
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" /> Add to cart
                    </>
                  )}
                </button>

                <p className="text-[11px] text-white/30 text-center">
                  Print-on-demand · Ships in 5–10 business days via Printful
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
