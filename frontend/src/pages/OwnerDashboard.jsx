import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "../lib/api";
import { money, ORDER_STATUS_FLOW, ORDER_STATUS_LABELS, formatDate } from "../lib/format";
import { useAuth } from "../context/AuthContext";
import { Loader } from "../components/ui/Loader";
import Modal from "../components/ui/Modal";
import {
  DashboardTabs,
  RevenueChart,
  StatCard,
  StatusBadge,
} from "../components/dashboard/Widgets";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "menu", label: "Menu" },
  { id: "orders", label: "Orders" },
  { id: "profile", label: "Restaurant" },
];

const EMPTY_ITEM = {
  name: "",
  description: "",
  image: "",
  price: "",
  categoryId: "",
  isAvailable: true,
  isFeatured: false,
};

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [context, setContext] = useState(null);
  const [restaurantId, setRestaurantId] = useState("");
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [menu, setMenu] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [itemModal, setItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState(EMPTY_ITEM);
  const [newCategory, setNewCategory] = useState("");
  const [profileForm, setProfileForm] = useState(null);

  const restaurant = context?.restaurants.find((entry) => entry.id === restaurantId);

  const flash = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(""), 2500);
  };

  const loadMenu = useCallback(async (id) => {
    const [menuData, categoryData] = await Promise.all([
      api.get(`/api/owner/restaurants/${id}/menu`),
      api.get(`/api/owner/restaurants/${id}/categories`),
    ]);
    setMenu(menuData.menuItems || []);
    setCategories(categoryData.categories || []);
  }, []);

  const loadOrders = useCallback(async (id, status) => {
    const query = status ? `?status=${status}` : "";
    const data = await api.get(`/api/owner/orders${query}`);
    setOrders(data.orders || []);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await api.get("/api/owner/context");
        if (!active) return;
        setContext(data);
        setRestaurantId(data.restaurants?.[0]?.id || "");
        const statsData = await api.get("/api/owner/stats");
        if (active) setStats(statsData);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!restaurantId) return;
    let active = true;
    (async () => {
      try {
        await loadMenu(restaurantId);
        if (active) setError("");
      } catch (err) {
        if (active) setError(err.message);
      }
    })();
    return () => {
      active = false;
    };
  }, [restaurantId, loadMenu]);

  useEffect(() => {
    if (!restaurantId) return;
    loadOrders(restaurantId, statusFilter).catch((err) => setError(err.message));
  }, [restaurantId, statusFilter, loadOrders]);

  useEffect(() => {
    if (restaurant) {
      setProfileForm({
        name: restaurant.name,
        description: restaurant.description || "",
        address: restaurant.address,
        city: restaurant.city,
        area: restaurant.area || "",
        phone: restaurant.phone || "",
        deliveryFee: restaurant.deliveryFee,
        minOrder: restaurant.minOrder,
        openingTime: restaurant.openingTime,
        closingTime: restaurant.closingTime,
        isActive: restaurant.isActive,
      });
    }
  }, [restaurantId]); // eslint-disable-line react-hooks/exhaustive-deps

  function openItem(item) {
    setEditingItem(item || null);
    setItemForm(
      item
        ? {
            name: item.name,
            description: item.description || "",
            image: item.image || "",
            price: item.price,
            categoryId: item.categoryId || "",
            isAvailable: item.isAvailable,
            isFeatured: item.isFeatured,
          }
        : { ...EMPTY_ITEM, categoryId: categories[0]?.id || "" }
    );
    setItemModal(true);
  }

  async function saveItem(event) {
    event.preventDefault();
    const payload = {
      name: itemForm.name.trim(),
      description: itemForm.description.trim() || null,
      image: itemForm.image.trim() || null,
      price: Number(itemForm.price),
      categoryId: itemForm.categoryId || null,
      isAvailable: itemForm.isAvailable,
      isFeatured: itemForm.isFeatured,
    };
    try {
      if (editingItem) {
        await api.patch(`/api/owner/menu/${editingItem.id}`, payload);
        flash("Menu item updated");
      } else {
        await api.post(`/api/owner/restaurants/${restaurantId}/menu`, payload);
        flash("Menu item added");
      }
      setItemModal(false);
      await loadMenu(restaurantId);
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleAvailability(item) {
    await api.patch(`/api/owner/menu/${item.id}`, { isAvailable: !item.isAvailable });
    await loadMenu(restaurantId);
  }

  async function deleteItem(item) {
    if (!window.confirm(`Delete ${item.name}? Past orders keep their snapshot.`)) return;
    await api.delete(`/api/owner/menu/${item.id}`);
    await loadMenu(restaurantId);
    flash("Menu item deleted");
  }

  async function addCategory(event) {
    event.preventDefault();
    if (!newCategory.trim()) return;
    try {
      await api.post(`/api/owner/restaurants/${restaurantId}/categories`, {
        name: newCategory.trim(),
      });
      setNewCategory("");
      await loadMenu(restaurantId);
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeCategory(id) {
    if (!window.confirm("Delete this category? Dishes keep existing but become uncategorised.")) return;
    try {
      await api.delete(`/api/owner/categories/${id}`);
      await loadMenu(restaurantId);
    } catch (err) {
      setError(err.message);
    }
  }

  async function advanceOrder(order) {
    const index = ORDER_STATUS_FLOW.indexOf(order.status);
    const next = ORDER_STATUS_FLOW[index + 1];
    if (!next) return;
    try {
      await api.patch(`/api/owner/orders/${order.id}/status`, { status: next });
      await loadOrders(restaurantId, statusFilter);
      flash(`Order ${order.orderNumber} → ${ORDER_STATUS_LABELS[next]}`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function rejectOrder(order) {
    if (!window.confirm("Reject and cancel this order?")) return;
    try {
      await api.patch(`/api/owner/orders/${order.id}/status`, {
        status: "CANCELLED",
        note: "Rejected by restaurant",
      });
      await loadOrders(restaurantId, statusFilter);
    } catch (err) {
      setError(err.message);
    }
  }

  async function saveRestaurant(event) {
    event.preventDefault();
    try {
      await api.patch(`/api/owner/restaurants/${restaurantId}`, {
        ...profileForm,
        deliveryFee: Number(profileForm.deliveryFee),
        minOrder: Number(profileForm.minOrder),
      });
      flash("Restaurant profile saved");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <Loader label="Opening your dashboard…" />;

  if (error && !context) {
    return (
      <div className="page narrow">
        <div className="empty-state">
          <h3>Dashboard unavailable</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!context?.restaurants?.length) {
    return (
      <div className="page narrow">
        <div className="empty-state">
          <h3>No restaurants linked to this account</h3>
          <p>Ask a CRAVELY admin to attach a restaurant to your owner profile.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page dash-page">
      {notice ? <div className="toast">{notice}</div> : null}

      <header className="page-head">
        <div>
          <span className="section-kicker">RESTAURANT OWNER</span>
          <h1>{restaurant?.name}</h1>
          <p className="page-sub">
            {user.name} · {context.profile.status}
          </p>
        </div>
        <div className="head-actions">
          <label className="inline-select">
            Restaurant
            <select value={restaurantId} onChange={(event) => setRestaurantId(event.target.value)}>
              {context.restaurants.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      {error ? <p className="form-error">{error}</p> : null}

      <DashboardTabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === "overview" ? (
        <>
          <div className="stat-grid">
            <StatCard label="Orders" value={stats?.totals.orders ?? 0} hint="All time" />
            <StatCard label="Revenue" value={money(stats?.totals.revenue)} hint="Excluding cancelled" />
            <StatCard label="Pending" value={stats?.totals.pending ?? 0} hint="Needs action" tone="warning" />
            <StatCard
              label="Avg. order"
              value={money(stats?.totals.avgOrderValue)}
              hint={`${stats?.totals.menuItems ?? 0} menu items`}
            />
          </div>

          <div className="split-panels">
            <section className="panel">
              <h2>Last 7 days</h2>
              <RevenueChart data={stats?.last7Days || []} />
            </section>
            <section className="panel">
              <h2>Top sellers</h2>
              {stats?.topItems?.length ? (
                <ul className="rank-list">
                  {stats.topItems.map((item) => (
                    <li key={item.name}>
                      <span>{item.name}</span>
                      <strong>
                        {item.quantity} sold · {money(item.revenue)}
                      </strong>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="form-hint">No sales recorded yet.</p>
              )}
            </section>
          </div>
        </>
      ) : null}

      {tab === "menu" ? (
        <>
          <div className="split-panels">
            <section className="panel">
              <div className="panel-head">
                <h2>Menu items ({menu.length})</h2>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => openItem(null)}>
                  <Plus size={14} /> Add item
                </button>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Dish</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Available</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {menu.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.name}</strong>
                          <em>{item.description}</em>
                        </td>
                        <td>{item.category?.name || "—"}</td>
                        <td>{money(item.price)}</td>
                        <td>
                          <label className="switch">
                            <input
                              type="checkbox"
                              checked={item.isAvailable}
                              onChange={() => toggleAvailability(item)}
                            />
                            <span />
                          </label>
                        </td>
                        <td className="row-actions">
                          <button type="button" className="link-btn" onClick={() => openItem(item)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className="icon-btn danger"
                            onClick={() => deleteItem(item)}
                            aria-label={`Delete ${item.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="panel">
              <h2>Categories</h2>
              <form className="inline-form" onSubmit={addCategory}>
                <input
                  value={newCategory}
                  onChange={(event) => setNewCategory(event.target.value)}
                  placeholder="New category name"
                />
                <button type="submit" className="btn btn-ghost btn-sm">
                  Add
                </button>
              </form>
              <ul className="simple-list">
                {categories.map((category) => (
                  <li key={category.id}>
                    <span>
                      {category.name}
                      <em>{category._count?.menuItems ?? 0} items</em>
                    </span>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={() => removeCategory(category.id)}
                      aria-label={`Delete ${category.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      ) : null}

      {tab === "orders" ? (
        <section className="panel">
          <div className="panel-head">
            <h2>Incoming orders</h2>
            <select
              className="inline-select-input"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="">All statuses</option>
              {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {orders.length === 0 ? (
            <p className="form-hint">No orders in this view.</p>
          ) : (
            <div className="order-cards">
              {orders.map((order) => (
                <article key={order.id} className="order-card">
                  <header>
                    <div>
                      <strong>{order.orderNumber}</strong>
                      <span>{formatDate(order.placedAt)}</span>
                    </div>
                    <StatusBadge status={order.status} />
                  </header>
                  <ul>
                    {order.items.map((item) => (
                      <li key={item.id}>
                        {item.quantity} × {item.name}
                        <span>{money(item.lineTotal)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="order-card-meta">
                    {order.customerName} · {order.customerPhone} · {order.deliveryAddress}
                  </p>
                  <footer>
                    <strong>{money(order.total)}</strong>
                    <div className="row-actions">
                      {["PENDING", "CONFIRMED"].includes(order.status) ? (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => rejectOrder(order)}
                        >
                          Reject
                        </button>
                      ) : null}
                      {ORDER_STATUS_FLOW.indexOf(order.status) >= 0 &&
                      ORDER_STATUS_FLOW.indexOf(order.status) < ORDER_STATUS_FLOW.length - 1 ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => advanceOrder(order)}
                        >
                          Mark {ORDER_STATUS_LABELS[ORDER_STATUS_FLOW[ORDER_STATUS_FLOW.indexOf(order.status) + 1]]}
                        </button>
                      ) : null}
                    </div>
                  </footer>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {tab === "profile" && profileForm ? (
        <section className="panel">
          <h2>Restaurant profile</h2>
          <form className="form-grid" onSubmit={saveRestaurant}>
            <label>
              Name
              <input
                value={profileForm.name}
                onChange={(event) => setProfileForm({ ...profileForm, name: event.target.value })}
              />
            </label>
            <label>
              Phone
              <input
                value={profileForm.phone}
                onChange={(event) => setProfileForm({ ...profileForm, phone: event.target.value })}
              />
            </label>
            <label className="span-2">
              Description
              <textarea
                rows={3}
                value={profileForm.description}
                onChange={(event) =>
                  setProfileForm({ ...profileForm, description: event.target.value })
                }
              />
            </label>
            <label className="span-2">
              Address
              <input
                value={profileForm.address}
                onChange={(event) => setProfileForm({ ...profileForm, address: event.target.value })}
              />
            </label>
            <label>
              City
              <input
                value={profileForm.city}
                onChange={(event) => setProfileForm({ ...profileForm, city: event.target.value })}
              />
            </label>
            <label>
              Area
              <input
                value={profileForm.area}
                onChange={(event) => setProfileForm({ ...profileForm, area: event.target.value })}
              />
            </label>
            <label>
              Delivery fee (Rs.)
              <input
                type="number"
                min="0"
                value={profileForm.deliveryFee}
                onChange={(event) =>
                  setProfileForm({ ...profileForm, deliveryFee: event.target.value })
                }
              />
            </label>
            <label>
              Minimum order (Rs.)
              <input
                type="number"
                min="0"
                value={profileForm.minOrder}
                onChange={(event) => setProfileForm({ ...profileForm, minOrder: event.target.value })}
              />
            </label>
            <label>
              Opens
              <input
                type="time"
                value={profileForm.openingTime}
                onChange={(event) =>
                  setProfileForm({ ...profileForm, openingTime: event.target.value })
                }
              />
            </label>
            <label>
              Closes
              <input
                type="time"
                value={profileForm.closingTime}
                onChange={(event) =>
                  setProfileForm({ ...profileForm, closingTime: event.target.value })
                }
              />
            </label>
            <label className="checkbox-row span-2">
              <input
                type="checkbox"
                checked={profileForm.isActive}
                onChange={(event) =>
                  setProfileForm({ ...profileForm, isActive: event.target.checked })
                }
              />
              Accepting orders
            </label>
            <button type="submit" className="btn btn-primary span-2">
              Save restaurant
            </button>
          </form>
        </section>
      ) : null}

      <Modal
        open={itemModal}
        title={editingItem ? `Edit ${editingItem.name}` : "Add menu item"}
        onClose={() => setItemModal(false)}
        footer={
          <button type="submit" form="item-form" className="btn btn-primary">
            {editingItem ? "Save changes" : "Add item"}
          </button>
        }
      >
        <form id="item-form" className="form" onSubmit={saveItem}>
          <label>
            Name
            <input
              required
              value={itemForm.name}
              onChange={(event) => setItemForm({ ...itemForm, name: event.target.value })}
            />
          </label>
          <label>
            Description
            <textarea
              rows={2}
              value={itemForm.description}
              onChange={(event) => setItemForm({ ...itemForm, description: event.target.value })}
            />
          </label>
          <div className="form-grid">
            <label>
              Price (Rs.)
              <input
                required
                type="number"
                min="1"
                value={itemForm.price}
                onChange={(event) => setItemForm({ ...itemForm, price: event.target.value })}
              />
            </label>
            <label>
              Category
              <select
                value={itemForm.categoryId}
                onChange={(event) => setItemForm({ ...itemForm, categoryId: event.target.value })}
              >
                <option value="">Uncategorised</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Image URL
            <input
              value={itemForm.image}
              onChange={(event) => setItemForm({ ...itemForm, image: event.target.value })}
              placeholder="https://…"
            />
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={itemForm.isAvailable}
              onChange={(event) => setItemForm({ ...itemForm, isAvailable: event.target.checked })}
            />
            Available to order
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={itemForm.isFeatured}
              onChange={(event) => setItemForm({ ...itemForm, isFeatured: event.target.checked })}
            />
            Feature this item
          </label>
        </form>
      </Modal>
    </div>
  );
}
