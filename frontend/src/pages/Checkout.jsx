import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapPin, Plus, ShieldCheck, Tag } from "lucide-react";
import { api } from "../lib/api";
import { money } from "../lib/format";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { Loader } from "../components/ui/Loader";

const EXPRESS_FEE = 150;

export default function Checkout() {
  const { user } = useAuth();
  const { cart, loadServerCart } = useCart();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [addressId, setAddressId] = useState("");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState({
    label: "Home",
    line1: "",
    city: "",
    area: "",
    phone: user?.phone || "",
  });
  const [customerName, setCustomerName] = useState(user?.name || "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone || "");
  const [notes, setNotes] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState("STANDARD");
  const [paymentMethod, setPaymentMethod] = useState("CASH_ON_DELIVERY");
  const [methods, setMethods] = useState([]);
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/api/users/me/addresses"),
      api.get("/api/orders/meta/payment-methods"),
      loadServerCart(),
    ])
      .then(([addressData, methodData]) => {
        if (!active) return;
        setAddresses(addressData.addresses || []);
        setAddressId(addressData.addresses?.[0]?.id || "");
        setShowAddressForm(!addressData.addresses?.length);
        setMethods(methodData.methods || []);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [loadServerCart]);

  const restaurant = cart.items?.[0]?.restaurant;

  const deliveryFee = useMemo(() => {
    if (!restaurant) return 0;
    if (deliveryMethod === "PICKUP") return 0;
    if (deliveryMethod === "EXPRESS") return restaurant.deliveryFee + EXPRESS_FEE;
    return restaurant.deliveryFee;
  }, [restaurant, deliveryMethod]);

  const discount = coupon?.discount || 0;
  const total = Math.max(0, (cart.subtotal || 0) - discount + deliveryFee);

  const distinctRestaurants = new Set(
    (cart.items || []).map((line) => line.menuItem?.restaurantId).filter(Boolean)
  );

  async function applyCoupon() {
    setCouponError("");
    setCoupon(null);
    if (!couponCode.trim()) return;
    try {
      const data = await api.post("/api/orders/meta/validate-coupon", {
        code: couponCode.trim(),
      });
      setCoupon(data);
    } catch (err) {
      setCouponError(err.message);
    }
  }

  async function saveAddress(event) {
    event.preventDefault();
    try {
      const data = await api.post("/api/users/me/addresses", addressForm);
      setAddresses((current) => [data.address, ...current]);
      setAddressId(data.address.id);
      setShowAddressForm(false);
      setAddressForm({ label: "Home", line1: "", city: "", area: "", phone: user?.phone || "" });
    } catch (err) {
      setError(err.message);
    }
  }

  async function placeOrder(event) {
    event.preventDefault();
    setError("");

    if (!cart.items?.length) {
      setError("Your cart is empty.");
      return;
    }
    if (distinctRestaurants.size > 1) {
      setError("Please order from one restaurant at a time.");
      return;
    }
    if (!addressId && !addressForm.line1) {
      setError("Select or add a delivery address.");
      return;
    }

    setPlacing(true);
    try {
      const payload = {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryMethod,
        paymentMethod,
        notes: notes.trim() || undefined,
        ...(addressId
          ? { addressId }
          : {
              deliveryAddress: [addressForm.line1, addressForm.area].filter(Boolean).join(", "),
              city: addressForm.city,
            }),
        ...(coupon ? { couponCode: coupon.code } : {}),
      };

      const data = await api.post("/api/orders", payload);
      await loadServerCart();
      navigate(`/order/${data.order.id}?placed=1`, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  }

  if (loading) return <Loader label="Preparing checkout…" />;

  if (!cart.items?.length) {
    return (
      <div className="page narrow">
        <div className="empty-state">
          <h3>Your cart is empty</h3>
          <p>Add a few dishes before checking out.</p>
          <Link to="/restaurants" className="btn btn-primary">
            Browse restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page checkout-page">
      <header className="page-head">
        <div>
          <span className="section-kicker">ALMOST THERE</span>
          <h1>
            Check<span>out</span>
          </h1>
          <p className="page-sub">Confirm your details and place a real order.</p>
        </div>
      </header>

      <form className="checkout-grid" onSubmit={placeOrder}>
        <div className="checkout-main">
          <section className="panel">
            <h2>Delivery address</h2>

            {addresses.length ? (
              <div className="address-grid">
                {addresses.map((address) => (
                  <label
                    key={address.id}
                    className={`address-card ${addressId === address.id ? "is-selected" : ""}`}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={addressId === address.id}
                      onChange={() => {
                        setAddressId(address.id);
                        setShowAddressForm(false);
                      }}
                    />
                    <span className="address-label">
                      <MapPin size={14} /> {address.label}
                      {address.isDefault ? <em>default</em> : null}
                    </span>
                    <strong>{address.line1}</strong>
                    <span>
                      {address.area ? `${address.area}, ` : ""}
                      {address.city}
                    </span>
                  </label>
                ))}

                <button
                  type="button"
                  className="address-card add-address"
                  onClick={() => {
                    setAddressId("");
                    setShowAddressForm(true);
                  }}
                >
                  <Plus size={16} /> Use a new address
                </button>
              </div>
            ) : null}

            {showAddressForm || addresses.length === 0 ? (
              <div className="form-grid">
                <label>
                  Address label
                  <input
                    value={addressForm.label}
                    onChange={(event) => setAddressForm({ ...addressForm, label: event.target.value })}
                  />
                </label>
                <label className="span-2">
                  Street address
                  <input
                    required
                    minLength={5}
                    placeholder="House / flat, street, block"
                    value={addressForm.line1}
                    onChange={(event) => setAddressForm({ ...addressForm, line1: event.target.value })}
                  />
                </label>
                <label>
                  City
                  <input
                    required
                    value={addressForm.city}
                    onChange={(event) => setAddressForm({ ...addressForm, city: event.target.value })}
                  />
                </label>
                <label>
                  Area
                  <input
                    value={addressForm.area}
                    onChange={(event) => setAddressForm({ ...addressForm, area: event.target.value })}
                  />
                </label>
                {addresses.length === 0 ? (
                  <button type="button" className="btn btn-ghost span-2" onClick={saveAddress}>
                    Save address for later
                  </button>
                ) : null}
              </div>
            ) : null}
          </section>

          <section className="panel">
            <h2>Contact details</h2>
            <div className="form-grid">
              <label>
                Full name
                <input
                  required
                  minLength={2}
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                />
              </label>
              <label>
                Phone number
                <input
                  required
                  type="tel"
                  placeholder="03xx xxxxxxx"
                  value={customerPhone}
                  onChange={(event) => setCustomerPhone(event.target.value)}
                />
              </label>
              <label className="span-2">
                Order notes <span className="optional">(optional)</span>
                <textarea
                  rows={2}
                  maxLength={500}
                  placeholder="Ring the bell, extra chutney, no onions…"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </label>
            </div>
          </section>

          <section className="panel">
            <h2>Delivery method</h2>
            <div className="option-cards">
              {[
                { id: "STANDARD", title: "Standard", hint: "Restaurant delivery time" },
                { id: "EXPRESS", title: "Express", hint: `Priority · +${money(EXPRESS_FEE)}` },
                { id: "PICKUP", title: "Pickup", hint: "Collect from the restaurant" },
              ].map((option) => (
                <label
                  key={option.id}
                  className={`option-card ${deliveryMethod === option.id ? "is-selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="deliveryMethod"
                    checked={deliveryMethod === option.id}
                    onChange={() => setDeliveryMethod(option.id)}
                  />
                  <strong>{option.title}</strong>
                  <span>{option.hint}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="panel">
            <h2>Payment</h2>
            <div className="option-cards">
              {methods.map((method) => (
                <label
                  key={method.id}
                  className={`option-card ${
                    paymentMethod === method.id ? "is-selected" : ""
                  } ${method.enabled ? "" : "is-disabled"}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    disabled={!method.enabled}
                    checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id)}
                  />
                  <strong>{method.label}</strong>
                  <span>{method.description}</span>
                </label>
              ))}
            </div>
            <p className="form-hint">
              <ShieldCheck size={14} /> Only cash on delivery is enabled. Online payments are
              switched on once our Pakistani payment provider credentials are live.
            </p>
          </section>
        </div>

        <aside className="checkout-summary">
          <div className="panel">
            <h2>Order summary</h2>
            {restaurant ? (
              <p className="summary-restaurant">
                From <strong>{restaurant.name}</strong>
              </p>
            ) : null}

            <ul className="summary-items">
              {cart.items.map((line) => (
                <li key={line.id}>
                  <span>
                    {line.quantity} × {line.menuItem.name}
                    {line.options?.length ? (
                      <em>{line.options.map((option) => option.name).join(", ")}</em>
                    ) : null}
                  </span>
                  <strong>{money(line.lineTotal)}</strong>
                </li>
              ))}
            </ul>

            <div className="coupon-box">
              <label htmlFor="coupon">
                <Tag size={14} /> Coupon code
              </label>
              <div>
                <input
                  id="coupon"
                  value={couponCode}
                  onChange={(event) => setCouponCode(event.target.value.toUpperCase())}
                  placeholder="WELCOME10"
                />
                <button type="button" className="btn btn-ghost btn-sm" onClick={applyCoupon}>
                  Apply
                </button>
              </div>
              {coupon ? (
                <p className="form-success">
                  {coupon.code}: {coupon.description} (−{money(coupon.discount)})
                </p>
              ) : null}
              {couponError ? <p className="form-error">{couponError}</p> : null}
            </div>

            <div className="totals">
              <div className="summary-row">
                <span>Subtotal</span>
                <strong>{money(cart.subtotal)}</strong>
              </div>
              <div className="summary-row">
                <span>Delivery</span>
                <strong>{deliveryFee ? money(deliveryFee) : "Free"}</strong>
              </div>
              {discount ? (
                <div className="summary-row discount">
                  <span>Discount</span>
                  <strong>− {money(discount)}</strong>
                </div>
              ) : null}
              <div className="summary-row total">
                <span>Total</span>
                <strong>{money(total)}</strong>
              </div>
            </div>

            {error ? <p className="form-error">{error}</p> : null}

            <button type="submit" className="btn btn-primary btn-block" disabled={placing}>
              {placing ? "Placing order…" : `Place order · ${money(total)}`}
            </button>
            <p className="form-hint">
              Your order is saved to our database and sent to the restaurant immediately.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
