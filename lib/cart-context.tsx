"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Product } from "./products";

export interface CartItem {
  product: Product;
  quantity: number;
  selectedFinish?: string;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number, selectedFinish?: string) => void;
  removeFromCart: (productId: number, selectedFinish?: string) => void;
  updateQuantity: (productId: number, quantity: number, selectedFinish?: string) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  iva: number;
  total: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = "sinigen_cart_v2_ars";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Cargar carrito desde localStorage en cliente
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Error al cargar carrito:", e);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Guardar en localStorage cada vez que cambien los items
  useEffect(() => {
    if (isHydrated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      } catch (e) {
        console.error("Error al guardar carrito:", e);
      }
    }
  }, [items, isHydrated]);

  const addToCart = (product: Product, quantity = 1, selectedFinish?: string) => {
    const finish = selectedFinish || product.finishOptions[0] || "Estándar";
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) => i.product.id === product.id && i.selectedFinish === finish
      );
      if (existingIndex > -1) {
        const copy = [...prev];
        copy[existingIndex].quantity += quantity;
        return copy;
      }
      return [...prev, { product, quantity, selectedFinish: finish }];
    });
  };

  const removeFromCart = (productId: number, selectedFinish?: string) => {
    setItems((prev) =>
      prev.filter(
        (i) => !(i.product.id === productId && (!selectedFinish || i.selectedFinish === selectedFinish))
      )
    );
  };

  const updateQuantity = (productId: number, quantity: number, selectedFinish?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedFinish);
      return;
    }
    setItems((prev) =>
      prev.map((i) => {
        if (i.product.id === productId && (!selectedFinish || i.selectedFinish === selectedFinish)) {
          return { ...i, quantity };
        }
        return i;
      })
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const iva = subtotal * 0.21;
  const total = subtotal + iva;

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        iva,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe ser utilizado dentro de un CartProvider");
  }
  return context;
}
