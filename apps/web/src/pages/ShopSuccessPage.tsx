import { useEffect, useState } from "react"
import { useSearchParams, Link } from "react-router-dom"
import { CheckCircle, Package, Truck, Clock, AlertTriangle } from "lucide-react"
import { api } from "@/lib/api"

interface OrderItem {
  id: string
  name: string
  size: string
  color: string
  quantity: number
  unitPrice: number
  imageUrl: string
}

interface Order {
  id: string
  status: string
  customerEmail: string
  customerName: string
  totalAmount: number
  currency: string
  trackingUrl: string | null
  trackingNumber: string | null
  createdAt: string
  items: OrderItem[]
}

const STATUS_LABELS: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  PENDING: { label: "Pending", color: "text-white/60", icon: <Clock className="w-5 h-5" /> },
  PAID: { label: "Payment confirmed", color: "text-toxic", icon: <CheckCircle className="w-5 h-5" /> },
  FULFILLING: { label: "Being fulfilled", color: "text-blue-400", icon: <Package className="w-5 h-5" /> },
  SHIPPED: { label: "Shipped", color: "text-green-400", icon: <Truck className="w-5 h-5" /> },
  DELIVERED: { label: "Delivered", color: "text-green-400", icon: <CheckCircle className="w-5 h-5" /> },
  CANCELED: { label: "Canceled", color: "text-red-400", icon: <AlertTriangle className="w-5 h-5" /> },
  FAILED: { label: "Payment failed", color: "text-red-400", icon: <AlertTriangle className="w-5 h-5" /> },
}

export function ShopSuccessPage() {
  const [params] = useSearchParams()
  const sessionId = params.get("session_id")

  const [order, setOrder] = useState<Order | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [attempts, setAttempts] = useState(0)

  useEffect(() => {
    if (!sessionId) return

    let stopped = false
    const MAX_ATTEMPTS = 15 // 30s at 2s intervals

    async function poll() {
      if (stopped) return
      try {
        const data = await api<Order>(`/api/shop/order/${sessionId}`)
        if (!stopped) {
          setOrder(data)
          // Keep polling until we're past PENDING/PAID for status updates
          setAttempts((a) => a + 1)
          if (a < MAX_ATTEMPTS && (data.status === "PENDING" || data.status === "PAID")) {
            setTimeout(poll, 2000)
          }
        }
      } catch (e) {
        if (!stopped) {
          setAttempts((a) => a + 1)
          if (attempts >= MAX_ATTEMPTS) {
            setNotFound(true)
          } else {
            setTimeout(poll, 2000)
          }
        }
      }
    }

    // Keep a local ref for the attempts count in closure
    let a = 0
    async function pollWithCount() {
      if (stopped) return
      try {
        const data = await api<Order>(`/api/shop/order/${sessionId}`)
        if (!stopped) {
          setOrder(data)
          a++
          if (a < MAX_ATTEMPTS && (data.status === "PENDING" || data.status === "PAID")) {
            setTimeout(pollWithCount, 2000)
          }
        }
      } catch {
        a++
        if (a >= MAX_ATTEMPTS) {
          if (!stopped) setNotFound(true)
        } else {
          setTimeout(pollWithCount, 2000)
        }
      }
    }

    pollWithCount()
    return () => { stopped = true }
  }, [sessionId])

  const statusInfo = order ? STATUS_LABELS[order.status] ?? STATUS_LABELS["PENDING"] : null

  return (
    <div className="min-h-screen bg-base flex flex-col items-center justify-center px-5">
      <div className="w-full max-w-lg">
        {/* Success header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full border-2 border-toxic/40 bg-toxic/10 mb-5">
            <CheckCircle className="w-10 h-10 text-toxic" />
          </div>
          <h1 className="font-display font-black uppercase text-3xl tracking-tight">
            Order placed!
          </h1>
          <p className="text-white/50 mt-2 text-sm">
            Thank you for your purchase. We'll get your gear out to you soon.
          </p>
        </div>

        {!sessionId && (
          <div className="border border-edge rounded p-6 text-center text-white/40 text-sm">
            No session ID in URL.
          </div>
        )}

        {sessionId && !order && !notFound && (
          <div className="border border-edge rounded p-6 text-center">
            <div className="flex items-center justify-center gap-3 text-white/50">
              <div className="w-5 h-5 border-2 border-toxic border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-display uppercase tracking-widest">Loading order…</span>
            </div>
          </div>
        )}

        {notFound && !order && (
          <div className="border border-yellow-500/30 rounded p-6 text-center">
            <p className="text-yellow-400 text-sm">
              Order details not available yet — check your email for confirmation.
            </p>
          </div>
        )}

        {order && (
          <div className="border border-edge rounded bg-[#0c0c0c] overflow-hidden">
            {/* Status */}
            <div className="border-b border-edge p-5 flex items-center gap-3">
              <span className={statusInfo?.color ?? "text-white/60"}>
                {statusInfo?.icon}
              </span>
              <div>
                <p className="text-xs text-white/40 uppercase tracking-widest font-display">Status</p>
                <p className={`font-display font-bold uppercase tracking-wide text-sm ${statusInfo?.color ?? ""}`}>
                  {statusInfo?.label ?? order.status}
                </p>
              </div>
            </div>

            {/* Order meta */}
            <div className="p-5 space-y-2 border-b border-edge text-sm">
              {order.customerEmail && (
                <div className="flex justify-between">
                  <span className="text-white/40">Email</span>
                  <span>{order.customerEmail}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-white/40">Order total</span>
                <span className="text-toxic font-display">${order.totalAmount.toFixed(2)}</span>
              </div>
              {order.trackingNumber && (
                <div className="flex justify-between items-center">
                  <span className="text-white/40">Tracking</span>
                  {order.trackingUrl ? (
                    <a
                      href={order.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-toxic underline text-xs"
                    >
                      {order.trackingNumber}
                    </a>
                  ) : (
                    <span>{order.trackingNumber}</span>
                  )}
                </div>
              )}
            </div>

            {/* Items */}
            {order.items.length > 0 && (
              <div className="p-5 space-y-3">
                <p className="text-[10px] uppercase tracking-[.25em] text-white/40 font-display mb-3">Items</p>
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 text-sm">
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-12 h-12 object-cover rounded flex-shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="truncate">{item.name}</p>
                      {(item.size || item.color) && (
                        <p className="text-xs text-white/40">
                          {[item.size, item.color].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-white/60">×{item.quantity}</p>
                      <p className="text-toxic font-display text-xs">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            to="/shop"
            className="text-xs text-white/40 hover:text-toxic uppercase tracking-widest font-display transition-colors"
          >
            ← Back to shop
          </Link>
          <span className="mx-4 text-white/20">·</span>
          <Link
            to="/"
            className="text-xs text-white/40 hover:text-toxic uppercase tracking-widest font-display transition-colors"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  )
}
