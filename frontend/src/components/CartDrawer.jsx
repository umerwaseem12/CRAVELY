import { Link, useLocation, useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { money } from "../lib/format";

export default function CartDrawer() {
  const { cart, drawerOpen, setDrawerOpen, updateQuantity, removeItem, clearCart, busy } =
    useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!drawerOpen) return null;

  const restaurant = cart.items?.[0]?.restaurant;
  const deliveryFee = restaurant?.deliveryFee ?? 0;

  function checkout() {
    setDrawerOpen(false);
    navigate(user ? "/checkout" : "/login?next=%2Fcheckout");
  }

  return (
    <div className="drawer-backdrop" role="presentation" onMouseDown={() => setDrawerOpen(false)}>
      <aside
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="drawer-head">
          <div>
            <span className="kicker">YOUR ORDER</span>
            <h2>Cart {cart.itemCount ? `(${cart.itemCount})` : ""}</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close cart"
          >
            <X size={18} />
          </button>
        </header>

        {cart.items?.length === 0 ? (
          <div className="drawer-empty">
            <ShoppingBag size={36} />
            <h3>Your cart is empty</h3>
            <p>Add something delicious from a restaurant menu.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setDrawerOpen(false);
                if (location.pathname === "/") {
                  const scroll = () => {
                    const el = document.getElementById("categories");
                    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                  };
                  requestAnimationFrame(() => setTimeout(scroll, 50));
                } else {
                  navigate("/#categories");
                }
              }}
            >
              Go to menu
            </button>
          </div>
        ) : (
          <>
            {restaurant ? (
              <div className="drawer-restaurant">
                <span className="dot" />
                Ordering from <strong>{restaurant.name}</strong>
              </div>
            ) : null}

            <ul className="drawer-items">
              {cart.items.map((line) => (
                <li key={line.id} className="drawer-item">
                  <img src={line.menuItem.image} alt={line.menuItem.name} loading="lazy" />
                  <div className="drawer-item-info">
                    <div className="drawer-item-top">
                      <strong>{line.menuItem.name}</strong>
                      <button
                        type="button"
                        className="icon-btn danger"
                        onClick={() => removeItem(line.id)}
                        aria-label={`Remove ${line.menuItem.name}`}
                        disabled={busy}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    {line.options?.length ? (
                      <p className="drawer-options">
                        {line.options.map((option) => option.name).join(", ")}
                      </p>
                    ) : null}
                    <div className="drawer-item-bottom">
                      <div className="qty">
                        <button
                          type="button"
                          onClick={() => updateQuantity(line.id, line.quantity - 1)}
                          disabled={line.quantity <= 1 || busy}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span>{line.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(line.id, line.quantity + 1)}
                          disabled={line.quantity >= 30 || busy}
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <strong className="line-total">{money(line.lineTotal)}</strong>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="drawer-foot">
              <div className="summary-row">
                <span>Subtotal</span>
                <strong>{money(cart.subtotal)}</strong>
              </div>
              <div className="summary-row muted">
                <span>Delivery from</span>
                <span>{money(deliveryFee)}</span>
              </div>
              <p className="drawer-note">
                Delivery method is confirmed at checkout.
              </p>
              <button type="button" className="btn btn-primary btn-block" onClick={checkout}>
                {user ? "Go to checkout" : "Sign in to checkout"}
              </button>
              <button
                type="button"
                className="link-btn"
                onClick={clearCart}
                disabled={busy}
              >
                Clear cart
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
