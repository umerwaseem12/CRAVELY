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
import { isUuid, loadBackendMenu } from "../lib/menu";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);
const GUEST_CART_KEY = "cravely_guest_cart";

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

function optionSignature(options) {
  return [...(options || [])]
    .map((option) => option.id || option.name)
    .sort()
    .join(",");
}

/** Maps UI options to server option ids (by id or by name). */
function mapOptionIds(backendItem, options) {
  const groups = backendItem?.customizationGroups || [];
  const all = groups.flatMap((group) => group.options || []);
  const ids = [];
  for (const option of options || []) {
    if (isUuid(option.id)) {
      ids.push(option.id);
      continue;
    }
    const match = all.find((entry) => entry.name === option.name);
    if (match) ids.push(match.id);
  }
  return [...new Set(ids)];
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(() => priceGuestCart(readGuestCart()));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const mergedFor = useRef(null);
  const noticeTimer = useRef(null);

  const showNotice = useCallback((message) => {
    setNotice(message);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 3500);
  }, []);

  useEffect(
    () => () => {
      clearTimeout(noticeTimer.current);
    },
    []
  );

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
          writeGuestCart([]);
        } catch {
          // Ignore merge failures; we still reload the server cart below.
        }
      } else {
        mergedFor.current = targetUser.id;
        if (guestItems.length && !mergeable.length) writeGuestCart([]);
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
            writeGuestCart([]);
          } catch {
            // Ignore merge failures; reload the server cart below.
          }
        } else {
          mergedFor.current = user.id;
          if (guestItems.length) writeGuestCart([]);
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
        let menu = null;
        try {
          menu = await loadBackendMenu();
        } catch {
          menu = null;
        }
        const backendItem =
          (isUuid(menuItem.id) && menu?.byId?.[menuItem.id]) ||
          menu?.byKey?.[`${menuItem.name}|${Number(menuItem.price)}`] ||
          null;

        if (user) {
          if (!backendItem) {
            const message = "This item is not available right now. Please refresh the page.";
            showNotice(message);
            const error = new Error(message);
            error.notified = true;
            throw error;
          }
          const optionIds = mapOptionIds(backendItem, options);
          const data = await api.post("/api/cart/items", {
            menuItemId: backendItem.id,
            quantity,
            optionIds,
            notes: notes || undefined,
          });
          setCart(data.cart);
          return data.cart;
        }

        // Guest cart: keep the server id so the cart merges after sign in.
        const lines = readGuestCart();
        const menuItemId = backendItem?.id || menuItem.id;
        const signature = optionSignature(options);
        const existing = lines.find(
          (line) =>
            line.menuItemId === menuItemId &&
            optionSignature(line.options) === signature &&
            (line.notes || "") === (notes || "")
        );
        if (existing) {
          existing.quantity = Math.min(30, existing.quantity + quantity);
        } else {
          lines.push({
            id: `guest-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
            menuItemId,
            quantity,
            notes: notes || "",
            options,
            menuItem,
            restaurant: menuItem.restaurant || null,
          });
        }
        writeGuestCart(lines);
        setCart(priceGuestCart(lines));
        return null;
      } catch (error) {
        if (!error?.notified) {
          showNotice(error?.message || "Could not add this item. Please try again.");
        }
        throw error;
      } finally {
        setBusy(false);
      }
    },
    [user, showNotice]
  );

  const updateQuantity = useCallback(
    async (lineId, quantity) => {
      if (quantity < 1) return;
      setBusy(true);
      try {
        if (user) {
          if (!isUuid(lineId)) {
            // Leftover guest line: drop it and reload the server cart.
            writeGuestCart(readGuestCart().filter((line) => line.id !== lineId));
            await loadServerCart();
            return;
          }
          const data = await api.patch(`/api/cart/items/${lineId}`, { quantity });
          setCart(data.cart);
        } else {
          const lines = readGuestCart().map((line) =>
            line.id === lineId ? { ...line, quantity: Math.min(30, quantity) } : line
          );
          writeGuestCart(lines);
          setCart(priceGuestCart(lines));
        }
      } catch (error) {
        showNotice(error?.message || "Could not update the cart. Please try again.");
      } finally {
        setBusy(false);
      }
    },
    [user, loadServerCart, showNotice]
  );

  const removeItem = useCallback(
    async (lineId) => {
      setBusy(true);
      try {
        if (user) {
          if (!isUuid(lineId)) {
            writeGuestCart(readGuestCart().filter((line) => line.id !== lineId));
            await loadServerCart();
            return;
          }
          const data = await api.delete(`/api/cart/items/${lineId}`);
          setCart(data.cart);
        } else {
          const lines = readGuestCart().filter((line) => line.id !== lineId);
          writeGuestCart(lines);
          setCart(priceGuestCart(lines));
        }
      } catch (error) {
        showNotice(error?.message || "Could not remove the item. Please try again.");
      } finally {
        setBusy(false);
      }
    },
    [user, loadServerCart, showNotice]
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
    } catch (error) {
      showNotice(error?.message || "Could not clear the cart. Please try again.");
    } finally {
      setBusy(false);
    }
  }, [user, showNotice]);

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
      showNotice,
    }),
    [
      cart,
      drawerOpen,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      loadServerCart,
      syncAfterLogin,
      busy,
      showNotice,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {notice ? (
        <div className="toast" role="status">
          {notice}
        </div>
      ) : null}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
