import { useState } from "react"
import { X, Trash2, ShoppingBag, Loader2 } from "lucide-react"
import { useCartStore, cartTotal, cartCount } from "@/stores/cartStore"
import { api } from "@/lib/api"

export function CartDrawer() {
  const { lines, isOpen, closeCart, removeItem, updateQuantity, clearCart } = useCartStore()
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const total = cartTotal(lines)
  const count = cartCount(lines)

  async function handleCheckout() {
    setLoading(true)
    setError(null)
    try {
      const items = lines.map((l) => ({ variantId: l.variant.id, quantity: l.quantity }))
      const { url } = await api<{ url: string; sessionId: string }>("/api/shop/checkout", {
        method: "POST",
        body: JSON.stringify({ items, customerEmail: email || undefined }),
      })
      clearCart()
      window.location.href = url
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed")
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
        onClick={closeCart}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-[#0c0c0c] border-l border-edge z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-edge">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-toxic" />
            <span className="font-display uppercase tracking-widest text-sm">
              Cart {count > 0 && <span className="text-toxic">({count})</span>}
            </span>
          </div>
          <button
            onClick={closeCart}
            className="p-2 hover:text-toxic transition-colors rounded"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {lines.length === 0 ? (
            <div className="text-center py-16 text-white/40">
              <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="font-display uppercase tracking-widest text-sm">Your cart is empty</p>
            </div>
          ) : (
            lines.map((line) => (
              <div
                key={line.variant.id}
                className="flex gap-3 border border-edge rounded p-3"
              >
                {line.variant.imageUrl && (
                  <img
                    src={line.variant.imageUrl}
                    alt={line.variant.name}
                    className="w-16 h-16 object-cover rounded flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{line.variant.productTitle}</p>
                  <p className="text-xs text-white/50 mt-0.5">
                    {[line.variant.size, line.variant.color].filter(Boolean).join(" · ")}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center gap-1 border border-edge rounded">
                      <button
                        onClick={() => updateQuantity(line.variant.id, line.quantity - 1)}
                        className="w-7 h-7 flex items-center justify-center hover:text-toxic transition-colors"
                      >
                        −
                      </button>
                      <span className="w-7 text-center text-sm">{line.quantity}</span>
                      <button
                        onClick={() => updateQuantity(line.variant.id, line.quantity + 1)}
                        className="w-7 h-7 flex items-center justify-center hover:text-toxic transition-colors"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(line.variant.id)}
                      className="ml-auto text-white/40 hover:text-red-400 transition-colors"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-display text-sm text-toxic">
                    ${(line.variant.retailPrice * line.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {lines.length > 0 && (
          <div className="border-t border-edge p-5 space-y-4">
            <input
              type="email"
              placeholder="Email for order confirmation (optional)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 rounded bg-base border border-edge focus:border-toxic outline-none text-sm"
            />

            <div className="flex justify-between items-center">
              <span className="text-sm text-white/50">Subtotal</span>
              <span className="font-display text-toxic">${total.toFixed(2)}</span>
            </div>
            <p className="text-[11px] text-white/30">+ $5.99 standard shipping, calculated at checkout</p>

            {error && <p className="text-red-400 text-sm">{error}</p>}

            <button
              onClick={handleCheckout}
              disabled={loading}
              className="btn-toxic w-full justify-center disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? "Redirecting…" : "Checkout via Stripe"}
            </button>

            <button
              onClick={clearCart}
              className="w-full text-xs text-white/30 hover:text-white/60 transition-colors uppercase tracking-widest font-display"
            >
              Clear cart
            </button>
          </div>
        )}
      </div>
    </>
  )
}
