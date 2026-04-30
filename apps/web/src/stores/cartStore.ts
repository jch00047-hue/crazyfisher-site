import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

export interface CartVariant {
  id: string
  name: string
  size: string
  color: string
  retailPrice: number
  imageUrl: string
  productTitle: string
  productSlug: string
}

export interface CartLine {
  variant: CartVariant
  quantity: number
}

interface CartState {
  lines: CartLine[]
  isOpen: boolean
  addItem: (variant: CartVariant, quantity?: number) => void
  removeItem: (variantId: string) => void
  updateQuantity: (variantId: string, quantity: number) => void
  clearCart: () => void
  openCart: () => void
  closeCart: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      isOpen: false,

      addItem: (variant, quantity = 1) => {
        const existing = get().lines.find((l) => l.variant.id === variant.id)
        if (existing) {
          set({
            lines: get().lines.map((l) =>
              l.variant.id === variant.id
                ? { ...l, quantity: l.quantity + quantity }
                : l
            ),
            isOpen: true,
          })
        } else {
          set({ lines: [...get().lines, { variant, quantity }], isOpen: true })
        }
      },

      removeItem: (variantId) => {
        set({ lines: get().lines.filter((l) => l.variant.id !== variantId) })
      },

      updateQuantity: (variantId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(variantId)
          return
        }
        set({
          lines: get().lines.map((l) =>
            l.variant.id === variantId ? { ...l, quantity } : l
          ),
        })
      },

      clearCart: () => set({ lines: [] }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
    }),
    {
      name: "cf-cart",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
)

export function cartTotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.variant.retailPrice * l.quantity, 0)
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.quantity, 0)
}
