import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  RefreshCw,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Package,
  CheckCircle,
  Truck,
  XCircle,
  Clock,
} from "lucide-react"
import { api } from "@/lib/api"
import { PageHeader, Card, Btn } from "@/components/admin/AdminUI"

// ── Types ─────────────────────────────────────────────────────────────────────

interface MerchVariant {
  id: string
  name: string
  size: string
  color: string
  retailPrice: number
  inStock: boolean
}

interface MerchProduct {
  id: string
  title: string
  slug: string
  basePrice: number
  thumbnailUrl: string
  isPublished: boolean
  sortOrder: number
  variants: MerchVariant[]
}

interface OrderItem {
  id: string
  name: string
  size: string
  color: string
  quantity: number
  unitPrice: number
}

interface MerchOrder {
  id: string
  stripeSessionId: string
  printfulOrderId: number | null
  customerEmail: string
  customerName: string
  totalAmount: number
  status: string
  trackingUrl: string | null
  trackingNumber: string | null
  createdAt: string
  items: OrderItem[]
}

// ── Status badge ──────────────────────────────────────────────────────────────

const STATUS_COLORS: Record<string, string> = {
  PENDING: "text-white/50 border-white/20",
  PAID: "text-toxic border-toxic/40",
  FULFILLING: "text-blue-400 border-blue-400/40",
  SHIPPED: "text-green-400 border-green-400/40",
  DELIVERED: "text-green-400 border-green-400/40",
  CANCELED: "text-red-400 border-red-400/40",
  FAILED: "text-red-400 border-red-400/40",
}

function StatusBadge({ status }: { status: string }) {
  const color = STATUS_COLORS[status] ?? "text-white/40 border-white/10"
  return (
    <span className={`inline-block border rounded-full px-2 py-0.5 text-[10px] font-display uppercase tracking-widest ${color}`}>
      {status}
    </span>
  )
}

// ── Products sub-panel ────────────────────────────────────────────────────────

function ProductsPanel() {
  const qc = useQueryClient()
  const [editId, setEditId] = useState<string | null>(null)
  const [editFields, setEditFields] = useState<{
    title?: string
    basePrice?: number
    isPublished?: boolean
  }>({})

  const { data: products = [], isLoading } = useQuery<MerchProduct[]>({
    queryKey: ["admin-merch-products"],
    queryFn: () => api("/api/admin/merch/products"),
  })

  const syncMut = useMutation({
    mutationFn: () =>
      api<{ created: number; updated: number; total: number }>("/api/admin/merch/sync", {
        method: "POST",
      }),
    onSuccess: (data) => {
      toast.success(`Synced ${data.total} products (${data.created} new, ${data.updated} updated)`)
      qc.invalidateQueries({ queryKey: ["admin-merch-products"] })
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Sync failed"),
  })

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: string; data: object }) =>
      api(`/api/admin/merch/products/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      toast.success("Product updated")
      qc.invalidateQueries({ queryKey: ["admin-merch-products"] })
      setEditId(null)
      setEditFields({})
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Update failed"),
  })

  function startEdit(p: MerchProduct) {
    setEditId(p.id)
    setEditFields({ title: p.title, basePrice: p.basePrice, isPublished: p.isPublished })
  }

  function saveEdit() {
    if (!editId) return
    updateMut.mutate({ id: editId, data: editFields })
  }

  function togglePublish(p: MerchProduct) {
    updateMut.mutate({ id: p.id, data: { isPublished: !p.isPublished } })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="text-sm text-white/50">
          {products.length} product{products.length !== 1 ? "s" : ""} · {products.filter((p) => p.isPublished).length} published
        </p>
        <Btn
          variant="ghost"
          onClick={() => syncMut.mutate()}
          disabled={syncMut.isPending}
          className="flex items-center gap-2 text-xs"
        >
          <RefreshCw className={`w-4 h-4 ${syncMut.isPending ? "animate-spin" : ""}`} />
          Sync from Printful
        </Btn>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-16 bg-white/5 rounded animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && products.length === 0 && (
        <Card>
          <p className="text-white/40 text-sm text-center py-4">
            No products yet. Click "Sync from Printful" or seed your database.
          </p>
        </Card>
      )}

      {products.map((p) => (
        <div key={p.id} className="border border-edge rounded bg-surface">
          {editId === p.id ? (
            <div className="p-4 space-y-3">
              <input
                className="w-full px-3 py-2 rounded bg-base border border-edge focus:border-toxic outline-none text-sm"
                value={editFields.title ?? ""}
                onChange={(e) => setEditFields((f) => ({ ...f, title: e.target.value }))}
                placeholder="Title"
              />
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 font-display block mb-1">
                    Base price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="w-full px-3 py-2 rounded bg-base border border-edge focus:border-toxic outline-none text-sm"
                    value={editFields.basePrice ?? 0}
                    onChange={(e) =>
                      setEditFields((f) => ({ ...f, basePrice: parseFloat(e.target.value) }))
                    }
                  />
                </div>
                <div className="flex items-end gap-2">
                  <label className="flex items-center gap-2 text-sm cursor-pointer mb-2">
                    <input
                      type="checkbox"
                      checked={editFields.isPublished ?? false}
                      onChange={(e) =>
                        setEditFields((f) => ({ ...f, isPublished: e.target.checked }))
                      }
                      className="accent-toxic"
                    />
                    <span className="text-xs uppercase tracking-widest font-display text-white/60">Published</span>
                  </label>
                </div>
              </div>
              <div className="flex gap-2">
                <Btn
                  variant="toxic"
                  onClick={saveEdit}
                  disabled={updateMut.isPending}
                  className="text-xs px-4 py-2"
                >
                  Save
                </Btn>
                <Btn
                  variant="ghost"
                  onClick={() => { setEditId(null); setEditFields({}) }}
                  className="text-xs px-4 py-2"
                >
                  Cancel
                </Btn>
              </div>
            </div>
          ) : (
            <div className="p-4 flex items-center gap-4">
              {p.thumbnailUrl && (
                <img
                  src={p.thumbnailUrl}
                  alt={p.title}
                  className="w-12 h-12 object-cover rounded flex-shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-display font-bold text-sm truncate">{p.title}</p>
                <p className="text-xs text-white/40 mt-0.5">
                  ${p.basePrice.toFixed(2)} · {p.variants.length} variant{p.variants.length !== 1 ? "s" : ""}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => togglePublish(p)}
                  title={p.isPublished ? "Unpublish" : "Publish"}
                  className={`p-2 rounded border transition-colors ${
                    p.isPublished
                      ? "border-toxic/40 text-toxic hover:bg-toxic/10"
                      : "border-edge text-white/30 hover:border-white/40 hover:text-white/60"
                  }`}
                >
                  {p.isPublished ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <Btn variant="ghost" onClick={() => startEdit(p)} className="text-xs px-3 py-1.5">
                  Edit
                </Btn>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// ── Orders sub-panel ──────────────────────────────────────────────────────────

function OrdersPanel() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState("")
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const { data, isLoading } = useQuery<{ items: MerchOrder[]; total: number }>({
    queryKey: ["admin-merch-orders", page, statusFilter],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), limit: "20" })
      if (statusFilter) params.set("status", statusFilter)
      return api(`/api/admin/merch/orders?${params}`)
    },
  })

  const confirmMut = useMutation({
    mutationFn: (id: string) =>
      api(`/api/admin/merch/orders/${id}/confirm`, { method: "POST" }),
    onSuccess: () => {
      toast.success("Order confirmed — Printful is now processing it")
      qc.invalidateQueries({ queryKey: ["admin-merch-orders"] })
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Confirm failed"),
  })

  const cancelMut = useMutation({
    mutationFn: (id: string) =>
      api(`/api/admin/merch/orders/${id}/cancel`, { method: "POST" }),
    onSuccess: () => {
      toast.success("Order canceled")
      qc.invalidateQueries({ queryKey: ["admin-merch-orders"] })
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Cancel failed"),
  })

  const statuses = ["", "PENDING", "PAID", "FULFILLING", "SHIPPED", "DELIVERED", "CANCELED", "FAILED"]
  const items = data?.items ?? []
  const total = data?.total ?? 0
  const totalPages = Math.ceil(total / 20)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <p className="text-sm text-white/50">{total} order{total !== 1 ? "s" : ""}</p>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
          className="px-3 py-1.5 rounded bg-base border border-edge text-sm text-white/70 outline-none focus:border-toxic"
        >
          {statuses.map((s) => (
            <option key={s} value={s}>{s || "All statuses"}</option>
          ))}
        </select>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-14 bg-white/5 rounded animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && items.length === 0 && (
        <Card>
          <p className="text-white/40 text-sm text-center py-4">No orders found.</p>
        </Card>
      )}

      {items.map((order) => (
        <div key={order.id} className="border border-edge rounded bg-surface overflow-hidden">
          <button
            className="w-full p-4 flex items-center gap-4 text-left hover:bg-white/5 transition-colors"
            onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-display text-sm font-bold truncate">{order.customerEmail || "—"}</span>
                <StatusBadge status={order.status} />
              </div>
              <p className="text-xs text-white/40 mt-0.5">
                ${order.totalAmount.toFixed(2)} ·{" "}
                {new Date(order.createdAt).toLocaleDateString()}
                {order.printfulOrderId ? ` · PF #${order.printfulOrderId}` : ""}
              </p>
            </div>
            {expandedId === order.id ? (
              <ChevronUp className="w-4 h-4 text-white/40 flex-shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-white/40 flex-shrink-0" />
            )}
          </button>

          {expandedId === order.id && (
            <div className="border-t border-edge p-4 space-y-4">
              {/* Items */}
              {order.items.length > 0 && (
                <div className="space-y-2">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-white/70">
                        {item.name}
                        {(item.size || item.color) && (
                          <span className="text-white/40 text-xs ml-1">
                            ({[item.size, item.color].filter(Boolean).join(" · ")})
                          </span>
                        )}{" "}
                        ×{item.quantity}
                      </span>
                      <span className="text-toxic font-display text-xs">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Tracking */}
              {order.trackingNumber && (
                <div className="text-sm">
                  <span className="text-white/40">Tracking: </span>
                  {order.trackingUrl ? (
                    <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="text-toxic underline">
                      {order.trackingNumber}
                    </a>
                  ) : (
                    <span>{order.trackingNumber}</span>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 flex-wrap">
                {order.status === "PAID" && order.printfulOrderId && (
                  <Btn
                    variant="toxic"
                    onClick={() => confirmMut.mutate(order.id)}
                    disabled={confirmMut.isPending}
                    className="text-xs px-3 py-1.5 flex items-center gap-1"
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> Confirm Printful Order
                  </Btn>
                )}
                {!["CANCELED", "FAILED", "SHIPPED", "DELIVERED"].includes(order.status) && (
                  <Btn
                    variant="danger"
                    onClick={() => cancelMut.mutate(order.id)}
                    disabled={cancelMut.isPending}
                    className="text-xs flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Cancel
                  </Btn>
                )}
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <Btn
            variant="ghost"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="text-xs px-3 py-1.5"
          >
            ← Prev
          </Btn>
          <span className="text-xs text-white/40 font-display">
            {page} / {totalPages}
          </span>
          <Btn
            variant="ghost"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="text-xs px-3 py-1.5"
          >
            Next →
          </Btn>
        </div>
      )}
    </div>
  )
}

// ── Main tab ──────────────────────────────────────────────────────────────────

type PanelKey = "products" | "orders"

export function MerchTab() {
  const [panel, setPanel] = useState<PanelKey>("products")

  return (
    <div>
      <PageHeader
        title="Merch"
        subtitle="Printful sync products, manage visibility, and review orders"
      />

      {/* Sub-nav */}
      <div className="flex border-b border-edge mb-6">
        {(["products", "orders"] as PanelKey[]).map((key) => (
          <button
            key={key}
            onClick={() => setPanel(key)}
            className={`px-5 py-3 text-xs font-display uppercase tracking-widest border-b-2 transition-colors ${
              panel === key
                ? "border-toxic text-toxic"
                : "border-transparent text-white/50 hover:text-white"
            }`}
          >
            {key}
          </button>
        ))}
      </div>

      {panel === "products" && <ProductsPanel />}
      {panel === "orders" && <OrdersPanel />}
    </div>
  )
}
