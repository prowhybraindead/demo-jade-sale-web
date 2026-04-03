"use client";

import { useState, useEffect, useCallback } from "react";
import type { Cart, CartItem, Order } from "@/types";

const CART_KEY = "jade_narrative_cart";

function getStoredCart(): Cart {
  if (typeof window === "undefined") return { items: [], total: 0, item_count: 0 };
  try {
    const stored = localStorage.getItem(CART_KEY);
    return stored ? JSON.parse(stored) : { items: [], total: 0, item_count: 0 };
  } catch {
    return { items: [], total: 0, item_count: 0 };
  }
}

function computeCart(items: CartItem[]): Cart {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const item_count = items.reduce((sum, item) => sum + item.quantity, 0);
  return { items, total, item_count };
}

export interface UseCartReturn {
  cart: Cart;
  addItem: (item: CartItem) => void;
  removeItem: (product_id: string, size?: string) => void;
  updateQuantity: (product_id: string, size: string | undefined, quantity: number) => void;
  clearCart: () => void;
  createOrder: (payload: any) => Promise<Order>;
  isCreatingOrder: boolean;
  orderError: string | null;
}

export function useCart(): UseCartReturn {
  const [cart, setCart] = useState<Cart>({ items: [], total: 0, item_count: 0 });
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  useEffect(() => {
    setCart(getStoredCart());
  }, []);

  const saveCart = useCallback((items: CartItem[]) => {
    const newCart = computeCart(items);
    setCart(newCart);
    localStorage.setItem(CART_KEY, JSON.stringify(newCart));
  }, []);

  const addItem = useCallback(
    (item: CartItem) => {
      const existing = cart.items.findIndex(
        (i) => i.product_id === item.product_id && i.size === item.size
      );
      const updated = [...cart.items];
      if (existing >= 0) {
        updated[existing] = {
          ...updated[existing],
          quantity: updated[existing].quantity + item.quantity,
        };
      } else {
        updated.push(item);
      }
      saveCart(updated);
    },
    [cart.items, saveCart]
  );

  const removeItem = useCallback(
    (product_id: string, size?: string) => {
      const updated = cart.items.filter(
        (i) => !(i.product_id === product_id && i.size === size)
      );
      saveCart(updated);
    },
    [cart.items, saveCart]
  );

  const updateQuantity = useCallback(
    (product_id: string, size: string | undefined, quantity: number) => {
      if (quantity <= 0) {
        removeItem(product_id, size);
        return;
      }
      const updated = cart.items.map((i) =>
        i.product_id === product_id && i.size === size ? { ...i, quantity } : i
      );
      saveCart(updated);
    },
    [cart.items, saveCart, removeItem]
  );

  const clearCart = useCallback(() => {
    saveCart([]);
  }, [saveCart]);

  /**
   * Create an order via the API. Can be called from payment handlers.
   * Payload should include:
   * - customer_name, customer_phone, customer_email, shipping_address
   * - shipping_method, shipping_fee, subtotal, total
   * - payment_method, notes (optional)
   * - items array with product_id, quantity, unit_price, etc.
   */
  const createOrder = useCallback(
    async (payload: any): Promise<Order> => {
      setIsCreatingOrder(true);
      setOrderError(null);

      try {
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to create order");
        }

        const order: Order = await response.json();
        return order;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Unknown error";
        setOrderError(errorMsg);
        throw err;
      } finally {
        setIsCreatingOrder(false);
      }
    },
    []
  );

  return {
    cart,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    createOrder,
    isCreatingOrder,
    orderError,
  };
}
