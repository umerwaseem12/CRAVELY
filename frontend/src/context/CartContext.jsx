import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { api } from "../lib/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);
const GUEST_CART_KEY = "cravely_guest_cart";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isUuid(value) {
  return typeof value === "string" && UUID_RE.test(value);
}

function readGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items) {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    /* ignore quota errors */
  }
}

function priceGuestCart(lines) {
  const items = lines.map((line) => {
    const unitPrice =
      Number(line.menuItem.price) +
      (line.options || []).reduce((sum, option) => sum + Number(option.priceDelta), 0);
    return {
      ...line,
      unitPrice,
      lineTotal: Number((unitPrice * line.quantity).toFixed(2)),
    };
  });
  const subtotal = items.reduce((sum, line) => sum + line.lineTotal, 0);
  const itemCount = items.reduce((sum, line) => sum + line.quantity, 0);
  return {
    items,
    subtotal: Number(subtotal.toFixed(2)),
    itemCount,
    guest: true,
  };
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(() => priceGuestCart(readGuestCart()));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const mergedFor = useRef(null);

  const loadServerCart = useCallback(async () => {
    const data = await api.get("/api/cart");
    setCart(data.cart);
    return data.cart;
  }, []);

  // Merge the guest cart (if any) into the signed-in cart and reload it.
  // Used by the login/register flows so navigation happens after the cart is ready.
  const syncAfterLogin = useCallback(async (targetUser) => {
    if (!targetUser?.id) return null;
    try {
      const guestItems = readGuestCart();
      // Only server-side (UUID) menu items can be merged; static showcase items
      // are not part of the backend catalogue and would fail validation.
      const mergeable = guestItems.filter((line) => isUuid(line.menuItemId));
      if (mergeable.length && mergedFor.current !== targetUser.id) {
        mergedFor.current = targetUser.id;
        try {
          await api.post("/api/cart/merge", {
            items: mergeable.map((line) => ({
              menuItemId: line.menuItemId,
              quantity: line.quantity,
            })),
          });
        } catch {
          // Ignore merge failures; we still reload the server cart below.
        }
        writeGuestCart([]);
      } else {
        mergedFor.current = targetUser.id;
      }
      const data = await api.get("/api/cart");
      setCart(data.cart);
      return data.cart;
    } catch {
      mergedFor.current = targetUser.id;
      try {
        const data = await api.get("/api/cart");
        setCart(data.cart);
        return data.cart;
      } catch {
        setCart({ items: [], subtotal: 0, itemCount: 0 });
        return null;
      }
    }
  }, []);

  // Guests keep their cart in localStorage; signed-in users use the API.
  useEffect(() => {
    if (!user) {
      setCart(priceGuestCart(readGuestCart()));
      return;
    }

    let cancelled = false;
    (async () => {
      // Skip if syncAfterLogin already handled this user.
      if (mergedFor.current === user.id) {
        try {
          const data = await api.get("/api/cart");
          if (!cancelled) setCart(data.cart);
        } catch {
          if (!cancelled) setCart({ items: [], subtotal: 0, itemCount: 0 });
        }
        return;
      }
      try {
        const guestItems = readGuestCart();
        const mergeable = guestItems.filter((line) => isUuid(line.menuItemId));
        if (mergeable.length) {
          mergedFor.current = user.id;
          try {
            await api.post("/api/cart/merge", {
              items: mergeable.map((line) => ({
                menuItemId: line.menuItemId,
                quantity: line.quantity,
              })),
            });
          } catch {
            // Ignore merge failures; reload the server cart below.
          }
          writeGuestCart([]);
        } else {
          mergedFor.current = user.id;
        }
        const data = await api.get("/api/cart");
        if (!cancelled) setCart(data.cart);
      } catch {
        if (!cancelled) {
          try {
            const data = await api.get("/api/cart");
            setCart(data.cart);
          } catch {
            setCart({ items: [], subtotal: 0, itemCount: 0 });
          }
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const addItem = useCallback(
    async (menuItem, { quantity = 1, options = [], notes = "" } = {}) => {
      setBusy(true);
      try {
        if (user) {
          try {
            const data = await api.post("/api/cart/items", {
              menuItemId: menuItem.id,
              quantity,
              optionIds: options.map((option) => option.id),
              notes: notes || undefined,
            });
            setCart(data.cart);
          } catch {
            // Fall back to guest cart for static menu items not present on the server.
            const lines = readGuestCart();
            const optionIds = options.map((option) => option.id).sort().join(",");
            const existing = lines.find(
              (line) =>
                line.menuItemId === menuItem.id &&
                [...(line.options || [])].map((o) => o.id).sort().join(",") === optionIds &&
                (line.notes || "") === (notes || "")
            );
            if (existing) {
              existing.quantity = Math.min(30, existing.quantity + quantity);
            } else {
              lines.push({
                id: `guest-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
                menuItemId: menuItem.id,
                quantity,
                notes: notes || "",
                options,
                menuItem,
                restaurant: menuItem.restaurant || null,
              });
            }
            writeGuestCart(lines);
            setCart(priceGuestCart(lines));
          }
        } else {
          const lines = readGuestCart();
          const optionIds = options.map((option) => option.id).sort().join(",");
          const existing = lines.find(
            (line) =>
              line.menuItemId === menuItem.id &&
              [...(line.options || [])].map((o) => o.id).sort().join(",") === optionIds &&
              (line.notes || "") === notes
          );
          if (existing) {
            existing.quantity = Math.min(30, existing.quantity + quantity);
          } else {
            lines.push({
              id: `guest-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
              menuItemId: menuItem.id,
              quantity,
              notes,
              options,
              menuItem,
              restaurant: menuItem.restaurant || null,
            });
          }
          writeGuestCart(lines);
          setCart(priceGuestCart(lines));
        }
      } finally {
        setBusy(false);
      }
    },
    [user]
  );

  const updateQuantity = useCallback(
    async (lineId, quantity) => {
      if (quantity < 1) return;
      setBusy(true);
      try {
        if (user) {
          const data = await api.patch(`/api/cart/items/${lineId}`, { quantity });
          setCart(data.cart);
        } else {
          const lines = readGuestCart().map((line) =>
            line.id === lineId ? { ...line, quantity: Math.min(30, quantity) } : line
          );
          writeGuestCart(lines);
          setCart(priceGuestCart(lines));
        }
      } finally {
        setBusy(false);
      }
    },
    [user]
  );

  const removeItem = useCallback(
    async (lineId) => {
      setBusy(true);
      try {
        if (user) {
          const data = await api.delete(`/api/cart/items/${lineId}`);
          setCart(data.cart);
        } else {
          const lines = readGuestCart().filter((line) => line.id !== lineId);
          writeGuestCart(lines);
          setCart(priceGuestCart(lines));
        }
      } finally {
        setBusy(false);
      }
    },
    [user]
  );

  const clearCart = useCallback(async () => {
    setBusy(true);
    try {
      if (user) {
        const data = await api.delete("/api/cart");
        setCart(data.cart);
      } else {
        writeGuestCart([]);
        setCart(priceGuestCart([]));
      }
    } finally {
      setBusy(false);
    }
  }, [user]);

  const value = useMemo(
    () => ({
      cart,
      cartCount: cart.itemCount || 0,
      drawerOpen,
      setDrawerOpen,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      loadServerCart,
      syncAfterLogin,
      busy,
    }),
    [cart, drawerOpen, addItem, updateQuantity, removeItem, clearCart, loadServerCart, syncAfterLogin, busy]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
