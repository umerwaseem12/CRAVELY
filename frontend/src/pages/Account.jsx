import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Heart, MapPin, Plus, Trash2 } from "lucide-react";
import { api } from "../lib/api";
import { money, ORDER_STATUS_LABELS, formatDate, statusTone } from "../lib/format";
import { useAuth } from "../context/AuthContext";
import { Loader } from "../components/ui/Loader";
import Modal from "../components/ui/Modal";

const TABS = [
  { id: "orders", label: "My orders" },
  { id: "profile", label: "Profile" },
  { id: "addresses", label: "Addresses" },
  { id: "favorites", label: "Favourites" },
];

const EMPTY_ADDRESS = { label: "Home", line1: "", city: "", area: "", phone: "", isDefault: false };

export default function Account() {
  const { user, setUser } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "orders";

  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [profile, setProfile] = useState({ name: user?.name || "", phone: user?.phone || "" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });

  const [addressModal, setAddressModal] = useState(false);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [editingAddress, setEditingAddress] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [orderData, addressData, favoriteData] = await Promise.all([
        api.get("/api/orders?limit=20"),
        api.get("/api/users/me/addresses"),
        api.get("/api/favorites"),
      ]);
      setOrders(orderData.orders || []);
      setAddresses(addressData.addresses || []);
      setFavorites(favoriteData.favorites || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Keep customer order statuses in sync with admin/owner updates.
  useEffect(() => {
    if (tab !== "orders") return undefined;
    let alive = true;
    const refresh = async () => {
      try {
        const data = await api.get("/api/orders?limit=20");
        if (alive) setOrders(data.orders || []);
      } catch {
        // Ignore background refresh errors.
      }
    };
    const timer = setInterval(refresh, 5000);
    const onFocus = () => {
      if (document.visibilityState === "visible") refresh();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      alive = false;
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [tab]);

  function flash(message) {
    setNotice(message);
    setError("");
    setTimeout(() => setNotice(""), 2500);
  }

  async function saveProfile(event) {
    event.preventDefault();
    try {
      const data = await api.patch("/api/users/me", profile);
      setUser((current) => ({ ...current, ...data.user }));
      flash("Profile updated");
    } catch (err) {
      setError(err.message);
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    try {
      await api.patch("/api/users/me/password", passwords);
      setPasswords({ currentPassword: "", newPassword: "" });
      flash("Password changed");
    } catch (err) {
      setError(err.message);
    }
  }

  function openAddress(address) {
    setEditingAddress(address?.id || null);
    setAddressForm(
      address
        ? {
            label: address.label,
            line1: address.line1,
            city: address.city,
            area: address.area || "",
            phone: address.phone || "",
            isDefault: address.isDefault,
          }
        : EMPTY_ADDRESS
    );
    setAddressModal(true);
  }

  async function saveAddress(event) {
    event.preventDefault();
    try {
      if (editingAddress) {
        await api.patch(`/api/users/me/addresses/${editingAddress}`, addressForm);
      } else {
        await api.post("/api/users/me/addresses", addressForm);
      }
      setAddressModal(false);
      const data = await api.get("/api/users/me/addresses");
      setAddresses(data.addresses);
      flash("Address saved");
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteAddress(id) {
    if (!window.confirm("Remove this address?")) return;
    await api.delete(`/api/users/me/addresses/${id}`);
    setAddresses((current) => current.filter((address) => address.id !== id));
  }

  async function removeFavorite(id) {
    await api.delete(`/api/favorites/${id}`);
    setFavorites((current) => current.filter((favorite) => favorite.id !== id));
  }

  return (
    <div className="page">
      {notice ? <div className="toast">{notice}</div> : null}

      <header className="page-head">
        <div>
          <span className="section-kicker">MY CRAVELY</span>
          <h1>
            Hi, <span>{user.name.split(" ")[0]}</span>
          </h1>
          <p className="page-sub">{user.email}</p>
        </div>
        <div className="head-actions">
          {user.role === "ADMIN" ? (
            <Link to="/admin" className="btn btn-ghost btn-sm">
              Admin dashboard
            </Link>
          ) : null}
          {user.role === "RESTAURANT_OWNER" ? (
            <Link to="/owner" className="btn btn-ghost btn-sm">
              Owner dashboard
            </Link>
          ) : null}
        </div>
      </header>

      <div className="dash-tabs" role="tablist">
        {TABS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={tab === entry.id}
            className={tab === entry.id ? "is-active" : ""}
            onClick={() => setParams(entry.id === "orders" ? {} : { tab: entry.id })}
          >
            {entry.label}
          </button>
        ))}
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      {tab === "orders" ? (
        loading ? (
          <Loader label="Loading your orders…" />
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <h3>No orders yet</h3>
            <p>Your first CRAVELY order is waiting to happen.</p>
            <Link to="/restaurants" className="btn btn-primary">
              Find food
            </Link>
          </div>
        ) : (
          <div className="order-list">
            {orders.map((order) => (
              <Link to={`/order/${order.id}`} key={order.id} className="order-list-item">
                <div>
                  <strong>{order.restaurant.name}</strong>
                  <span>
                    {order.orderNumber} · {formatDate(order.placedAt)}
                  </span>
                  <em>
                    {order.items[0]?.name}
                    {order.items.length > 1 ? ` +${order.items.length - 1} more` : ""}
                  </em>
                </div>
                <div className="order-list-side">
                  <span className={`badge ${statusTone(order.status)}`}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                  <strong>{money(order.total)}</strong>
                </div>
              </Link>
            ))}
          </div>
        )
      ) : null}

      {tab === "profile" ? (
        <div className="split-panels">
          <section className="panel">
            <h2>Profile details</h2>
            <form className="form" onSubmit={saveProfile}>
              <label>
                Full name
                <input
                  required
                  minLength={2}
                  value={profile.name}
                  onChange={(event) => setProfile({ ...profile, name: event.target.value })}
                />
              </label>
              <label>
                Phone
                <input
                  value={profile.phone}
                  onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
                  placeholder="03xx xxxxxxx"
                />
              </label>
              <label>
                Email
                <input value={user.email} disabled />
              </label>
              <button type="submit" className="btn btn-primary">
                Save changes
              </button>
            </form>
          </section>

          <section className="panel">
            <h2>Change password</h2>
            <form className="form" onSubmit={changePassword}>
              <label>
                Current password
                <input
                  type="password"
                  required
                  value={passwords.currentPassword}
                  onChange={(event) =>
                    setPasswords({ ...passwords, currentPassword: event.target.value })
                  }
                />
              </label>
              <label>
                New password
                <input
                  type="password"
                  required
                  minLength={8}
                  value={passwords.newPassword}
                  onChange={(event) =>
                    setPasswords({ ...passwords, newPassword: event.target.value })
                  }
                />
              </label>
              <button type="submit" className="btn btn-ghost">
                Update password
              </button>
            </form>
          </section>
        </div>
      ) : null}

      {tab === "addresses" ? (
        <section className="panel">
          <div className="panel-head">
            <h2>Saved addresses</h2>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => openAddress(null)}>
              <Plus size={14} /> Add address
            </button>
          </div>

          {addresses.length === 0 ? (
            <p className="form-hint">No addresses saved yet.</p>
          ) : (
            <div className="address-grid">
              {addresses.map((address) => (
                <div key={address.id} className="address-card">
                  <span className="address-label">
                    <MapPin size={14} /> {address.label}
                    {address.isDefault ? <em>default</em> : null}
                  </span>
                  <strong>{address.line1}</strong>
                  <span>
                    {address.area ? `${address.area}, ` : ""}
                    {address.city}
                  </span>
                  <div className="address-actions">
                    <button type="button" className="link-btn" onClick={() => openAddress(address)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="link-btn danger"
                      onClick={() => deleteAddress(address.id)}
                    >
                      <Trash2 size={13} /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {tab === "favorites" ? (
        <section className="panel">
          <h2>Favourites</h2>
          {favorites.length === 0 ? (
            <p className="form-hint">Tap the heart on a restaurant to save it here.</p>
          ) : (
            <div className="favorite-list">
              {favorites.map((favorite) => (
                <div key={favorite.id} className="favorite-item">
                  {favorite.restaurant ? (
                    <Link to={`/restaurant/${favorite.restaurant.slug}`}>
                      <img src={favorite.restaurant.image} alt="" />
                      <div>
                        <strong>{favorite.restaurant.name}</strong>
                        <span>{favorite.restaurant.city}</span>
                      </div>
                    </Link>
                  ) : (
                    <Link to={`/restaurant/${favorite.menuItem?.restaurant?.slug || ""}`}>
                      <img src={favorite.menuItem?.image} alt="" />
                      <div>
                        <strong>{favorite.menuItem?.name}</strong>
                        <span>{favorite.menuItem?.restaurant?.name}</span>
                      </div>
                    </Link>
                  )}
                  <div className="favorite-side">
                    <strong>
                      {favorite.restaurant
                        ? money(favorite.restaurant.deliveryFee)
                        : money(favorite.menuItem?.price)}
                    </strong>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={() => removeFavorite(favorite.id)}
                      aria-label="Remove favourite"
                    >
                      <Heart size={14} fill="currentColor" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : null}

      <Modal
        open={addressModal}
        title={editingAddress ? "Edit address" : "New address"}
        onClose={() => setAddressModal(false)}
        footer={<button type="submit" form="address-form" className="btn btn-primary">Save address</button>}
      >
        <form id="address-form" className="form" onSubmit={saveAddress}>
          <label>
            Label
            <input
              value={addressForm.label}
              onChange={(event) => setAddressForm({ ...addressForm, label: event.target.value })}
            />
          </label>
          <label>
            Street address
            <input
              required
              value={addressForm.line1}
              onChange={(event) => setAddressForm({ ...addressForm, line1: event.target.value })}
            />
          </label>
          <div className="form-grid">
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
          </div>
          <label>
            Phone
            <input
              value={addressForm.phone}
              onChange={(event) => setAddressForm({ ...addressForm, phone: event.target.value })}
            />
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={addressForm.isDefault}
              onChange={(event) =>
                setAddressForm({ ...addressForm, isDefault: event.target.checked })
              }
            />
            Make this my default address
          </label>
        </form>
      </Modal>
    </div>
  );
}
