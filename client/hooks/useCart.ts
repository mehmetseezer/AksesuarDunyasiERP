import { useState, useCallback, useRef, useEffect } from 'react';
import { BulkProduct, SingleDevice } from '@/lib/types';

export type CartItemNew = {
  type: 'bulk';
  product: BulkProduct;
  quantity: number;
  unit_price: number;
};

export type CartItemUsed = {
  type: 'single';
  product: SingleDevice;
  quantity: 1;
  unit_price: number;
};

export type CartItem = CartItemNew | CartItemUsed;

export function useCart() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const prevTotalRef = useRef<number>(0);

  const addNewToCart = useCallback((product: BulkProduct) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.type === 'bulk' && i.product.id === product.id);
      if (existing && existing.type === 'bulk') {
        if (existing.quantity >= product.quantity) return prev;
        return prev.map((i) =>
          i.type === 'bulk' && i.product.id === product.id
            ? { ...i, quantity: i.quantity + 1 }
            : i,
        );
      }
      if (product.quantity === 0) return prev;
      return [...prev, { type: 'bulk', product, quantity: 1, unit_price: Number(product.selling_price) }];
    });
  }, []);

  const addUsedToCart = useCallback((product: SingleDevice) => {
    setCart((prev) => {
      if (prev.some((i) => i.type === 'single' && i.product.id === product.id)) return prev;
      return [...prev, { type: 'single', product, quantity: 1, unit_price: 0 }];
    });
  }, []);

  const removeItem = useCallback((idx: number) => {
    setCart((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const updateQty = useCallback((idx: number, delta: number) => {
    setCart((prev) =>
      prev.map((item, i) => {
        if (i !== idx || item.type === 'single') return item;
        const newQty = item.quantity + delta;
        if (newQty < 1 || (item.product.quantity !== undefined && newQty > item.product.quantity)) return item;
        return { ...item, quantity: newQty };
      }),
    );
  }, []);

  const updatePrice = useCallback((idx: number, val: string) => {
    const price = parseFloat(val) || 0;
    setCart((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, unit_price: price } : item,
      ),
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const total = cart.reduce((s, i) => s + i.unit_price * i.quantity, 0);

  return {
    cart,
    setCart,
    addNewToCart,
    addUsedToCart,
    removeItem,
    updateQty,
    updatePrice,
    clearCart,
    total,
    prevTotalRef,
  };
}
