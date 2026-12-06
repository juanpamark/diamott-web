"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useSyncExternalStore,
} from "react";
import { Product, CartItem, CheckoutCustomerData } from "@/lib/constants";
import { formatCurrency } from "@/lib/formatters";
import { openWhatsAppChat } from "@/lib/whatsapp";
import { useCatalog } from "@/context/CatalogContext";

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: Product, quantity?: number, openDrawer?: boolean) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  subtotalFormatted: string;
  checkoutViaWhatsApp: (customerData: CheckoutCustomerData) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "diamott_cart_v1";
const EMPTY_CART: CartItem[] = [];

const cartListeners = new Set<() => void>();
let cachedRawCart: string | null | undefined;
let cachedParsedCart: CartItem[] = EMPTY_CART;

/**
 * Valida la integridad de los elementos recuperados desde localStorage
 * para evitar errores de renderizado o cálculos NaN ante datos corruptos.
 */
function sanitizeStoredCart(rawData: unknown): CartItem[] {
  if (!Array.isArray(rawData)) return EMPTY_CART;
  return rawData.filter((entry): entry is CartItem => {
    if (!entry || typeof entry !== "object") return false;
    const item = entry as Partial<CartItem>;
    if (!item.product || typeof item.product !== "object") return false;
    const p = item.product as Partial<Product>;
    return (
      typeof p.id === "string" &&
      p.id.trim().length > 0 &&
      typeof p.nombre_producto === "string" &&
      typeof p.precio === "number" &&
      Number.isFinite(p.precio) &&
      p.precio >= 0 &&
      typeof item.quantity === "number" &&
      Number.isInteger(item.quantity) &&
      item.quantity >= 1
    );
  });
}

function getCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRawCart) {
      return cachedParsedCart;
    }
    cachedRawCart = raw;
    if (!raw) {
      cachedParsedCart = EMPTY_CART;
      return cachedParsedCart;
    }
    cachedParsedCart = sanitizeStoredCart(JSON.parse(raw));
    return cachedParsedCart;
  } catch {
    return EMPTY_CART;
  }
}

function getCartServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function subscribeToCart(callback: () => void): () => void {
  cartListeners.add(callback);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === CART_STORAGE_KEY) {
      callback();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    cartListeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function writeCartStorage(nextItems: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(nextItems);
    cachedRawCart = serialized;
    cachedParsedCart = nextItems;
    localStorage.setItem(CART_STORAGE_KEY, serialized);
  } catch (e) {
    console.error("Error al persistir el carrito en localStorage:", e);
  }
  cartListeners.forEach((listener) => listener());
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { products } = useCatalog();
  const rawItems = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getCartServerSnapshot
  );
  const [isOpen, setIsOpen] = useState(false);

  // Sincronizar precios, nombres e imágenes con el catálogo vigente sin mutar estado en useEffect
  const items = useMemo(() => {
    if (rawItems.length === 0 || products.length === 0) return rawItems;
    const productMap = new Map(products.map((p) => [p.id, p]));
    return rawItems.map((item) => {
      const fresh = productMap.get(item.product.id);
      return fresh ? { ...item, product: fresh } : item;
    });
  }, [rawItems, products]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addToCart = useCallback(
    (product: Product, quantity: number = 1, openDrawer: boolean = false) => {
      const safeQty = Math.max(1, Math.floor(quantity));
      const current = getCartSnapshot();
      const existingIndex = current.findIndex((item) => item.product.id === product.id);
      const next =
        existingIndex > -1
          ? current.map((item, idx) =>
              idx === existingIndex
                ? { ...item, quantity: item.quantity + safeQty }
                : item
            )
          : [...current, { product, quantity: safeQty }];

      writeCartStorage(next);
      if (openDrawer) {
        setIsOpen(true);
      }
    },
    []
  );

  const removeFromCart = useCallback((productId: string) => {
    const current = getCartSnapshot();
    writeCartStorage(current.filter((item) => item.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const current = getCartSnapshot();
    if (quantity <= 0) {
      writeCartStorage(current.filter((item) => item.product.id !== productId));
      return;
    }
    const safeQty = Math.floor(quantity);
    writeCartStorage(
      current.map((item) =>
        item.product.id === productId ? { ...item, quantity: safeQty } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    writeCartStorage(EMPTY_CART);
  }, []);

  const totalItems = useMemo(() => {
    return items.reduce((acc, item) => acc + item.quantity, 0);
  }, [items]);

  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => acc + item.product.precio * item.quantity, 0);
  }, [items]);

  const subtotalFormatted = useMemo(() => formatCurrency(subtotal), [subtotal]);

  // Checkout preformateado y codificado hacia la API oficial de WhatsApp
  const checkoutViaWhatsApp = useCallback(
    (customerData: CheckoutCustomerData) => {
      if (items.length === 0) return;

      const productLines = items
        .map(
          (item) =>
            `- ${item.quantity}x ${item.product.nombre_producto} (${item.product.pagina}${
              item.product.subcategoria ? ` - ${item.product.subcategoria}` : ""
            }) -> ${formatCurrency(item.product.precio * item.quantity)}`
        )
        .join("\n");

      const deliveryLines: string[] = [];
      if (customerData.nombre?.trim()) {
        deliveryLines.push(`- Nombre: ${customerData.nombre.trim()}`);
      }
      if (customerData.direccionCiudad?.trim()) {
        deliveryLines.push(`- Direccion / Ciudad: ${customerData.direccionCiudad.trim()}`);
      }
      deliveryLines.push(`- Metodo de pago: ${customerData.metodoPago || "A convenir"}`);

      const deliverySection = `📍 *Datos de entrega y pago:*
${deliveryLines.join("\n")}`;

      const message = `✨ *NUEVO PEDIDO - DI'AMOTT*

🛍️ *Productos solicitados:*
${productLines}

💰 *Total a pagar:* ${formatCurrency(subtotal)}

${deliverySection}

Hola Di'amott, deseo confirmar la disponibilidad de estos productos para realizar el pago de mi pedido.`;

      openWhatsAppChat(message);
    },
    [items, subtotal]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart,
        closeCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        subtotalFormatted,
        checkoutViaWhatsApp,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe ser usado dentro de un CartProvider");
  }
  return context;
}
