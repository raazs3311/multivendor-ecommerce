import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product, AuthResponseUser } from '@workspace/api-client-react';

export interface CartItem extends Product {
  cartQuantity: number;
}

interface AppState {
  // Auth
  token: string | null;
  user: AuthResponseUser | null;
  setAuth: (token: string, user: AuthResponseUser) => void;
  logout: () => void;
  
  // Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Auth State
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
      
      // Cart State
      cart: [],
      addToCart: (product, quantity) => {
        const cart = get().cart;
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
          set({
            cart: cart.map(item => 
              item.id === product.id 
                ? { ...item, cartQuantity: item.cartQuantity + quantity } 
                : item
            )
          });
        } else {
          set({ cart: [...cart, { ...product, cartQuantity: quantity }] });
        }
      },
      removeFromCart: (productId) => set({ cart: get().cart.filter(item => item.id !== productId) }),
      updateCartQuantity: (productId, quantity) => set({ 
        cart: get().cart.map(item => item.id === productId ? { ...item, cartQuantity: quantity } : item) 
      }),
      clearCart: () => set({ cart: [] }),
      getCartTotal: () => get().cart.reduce((total, item) => total + (Number(item.price) * item.cartQuantity), 0),
    }),
    { name: 'market-hub-storage' }
  )
);
