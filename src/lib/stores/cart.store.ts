import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant?: string;
  quantity: number;
  stock?: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, variant?: string) => void;
  increaseQuantity: (productId: string, variant?: string) => void;
  decreaseQuantity: (productId: string, variant?: string) => void;
  clearCart: () => void;
  setItems: (items: CartItem[]) => void;
  getTotalItems: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        set((state) => {
          const existingIndex = state.items.findIndex(
            (i) => i.productId === item.productId && (i.variant || "") === (item.variant || "")
          );

          if (existingIndex > -1) {
            const updated = [...state.items];
            const currentItem = updated[existingIndex];
            const maxStock = currentItem.stock || 999;
            const newQty = Math.min(currentItem.quantity + item.quantity, maxStock);
            updated[existingIndex] = { ...currentItem, quantity: newQty };
            return { items: updated };
          }

          return { items: [...state.items, item] };
        });
      },
      removeItem: (productId, variant = "") => {
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && (i.variant || "") === variant)
          ),
        }));
      },
      increaseQuantity: (productId, variant = "") => {
        set((state) => ({
          items: state.items.map((i) => {
            if (i.productId === productId && (i.variant || "") === variant) {
              const maxStock = i.stock || 999;
              return { ...i, quantity: Math.min(i.quantity + 1, maxStock) };
            }
            return i;
          }),
        }));
      },
      decreaseQuantity: (productId, variant = "") => {
        set((state) => ({
          items: state.items
            .map((i) => {
              if (i.productId === productId && (i.variant || "") === variant) {
                return { ...i, quantity: i.quantity - 1 };
              }
              return i;
            })
            .filter((i) => i.quantity > 0),
        }));
      },
      clearCart: () => set({ items: [] }),
      setItems: (items) => set({ items }),
      getTotalItems: () => {
        return get().items.reduce((total, i) => total + i.quantity, 0);
      },
      getSubtotal: () => {
        return get().items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      },
    }),
    {
      name: "zenith_cart",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
