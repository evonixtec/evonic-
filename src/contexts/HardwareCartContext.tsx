import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export interface HardwareCartItem {
  id: string;
  name: string;
  category: string;
  unitPrice?: number;
  priceLabel: string;
  quantity: number;
}

interface HardwareCartContextValue {
  items: HardwareCartItem[];
  totalQty: number;
  estimatedSubtotal: number;
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (item: Omit<HardwareCartItem, 'quantity'>) => void;
  updateQty: (id: string, qty: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = 'evonix_hardware_quote_cart_v1';

const HardwareCartContext = createContext<HardwareCartContextValue | undefined>(undefined);

function loadInitialCart(): HardwareCartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 40) : [];
  } catch {
    return [];
  }
}

export const HardwareCartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<HardwareCartItem[]>(loadInitialCart);
  const [isDrawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addItem = (incoming: Omit<HardwareCartItem, 'quantity'>) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === incoming.id);
      if (idx >= 0) {
        return prev.map((i, k) => (k === idx ? { ...i, quantity: Math.min(i.quantity + 1, 500) } : i));
      }
      return [...prev, { ...incoming, quantity: 1 }];
    });
    setDrawerOpen(true);
  };

  const updateQty = (id: string, qty: number) => {
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.id !== id));
      return;
    }
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: Math.min(qty, 500) } : i)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = () => setItems([]);

  const totalQty = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const estimatedSubtotal = useMemo(
    () => items.reduce((sum, i) => sum + (i.unitPrice || 0) * i.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalQty,
      estimatedSubtotal,
      isDrawerOpen,
      setDrawerOpen,
      addItem,
      updateQty,
      removeItem,
      clearCart,
    }),
    [items, totalQty, estimatedSubtotal, isDrawerOpen]
  );

  return <HardwareCartContext.Provider value={value}>{children}</HardwareCartContext.Provider>;
};

export function useHardwareCart(): HardwareCartContextValue {
  const ctx = useContext(HardwareCartContext);
  if (!ctx) {
    throw new Error('useHardwareCart must be used within HardwareCartProvider');
  }
  return ctx;
}
