import { useCallback, useEffect, useState } from "react";
import { Plus, ShieldCheck, Trash2 } from "lucide-react";
import { api } from "../lib/api";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_LABELS,
  formatDate,
  money,
  statusTone,
} from "../lib/format";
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
  { id: "restaurants", label: "Restaurants" },
  { id: "users", label: "Users" },
  { id: "orders", label: "Orders" },
  { id: "reviews", label: "Reviews" },
  { id: "coupons", label: "Coupons" },
  { id: "settings", label: "Settings" },
];

const EMPTY_COUPON = {
  code: "",
  type: "PERCENT",
  value: 10,
  minSubtotal: 500,
  maxDiscount: 400,
  usageLimit: "",
  isActive: true,
};

export default function AdminDashboard() {
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [couponModal, setCouponModal] = useState(false);
  const [couponForm, setCouponForm] = useState(EMPTY_COUPON);

  const flash = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(""), 2500);
  };

  const loadStats = useCallback(async () => {
    const data = await api.get("/api/admin/stats");
    setStats(data);
  }, []);

  const loadTab = useCallback(async (nextTab) => {
    if (nextTab === "restaurants") {
      const data = await api.get("/api/admin/restaurants?limit=50");
      setRestaurants(data.restaurants || []);
    }
    if (nextTab === "users") {
      const data = await api.get("/api/admin/users?limit=50");
      setUsers(data.users || []);
    }
    if (nextTab === "orders") {
      const data = await api.get("/api/admin/orders?limit=50");
      setOrders(data.orders || []);
    }
    if (nextTab === "reviews") {
      const data = await api.get("/api/admin/reviews?limit=50");
      setReviews(data.reviews || []);
    }
    if (nextTab === "coupons") {
      const data = await api.get("/api/admin/coupons");
      setCoupons(data.coupons || []);
    }
    if (nextTab === "settings") {
      const data = await api.get("/api/admin/settings");
      setSettings({
        platformCommissionPercent: data.settings.platformCommissionPercent ?? 10,
        supportPhone: data.settings.supportPhone ?? "",
        supportEmail: data.settings.supportEmail ?? "",
      });
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await Promise.all([loadStats(), loadTab("overview")]);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadStats, loadTab]);

  useEffect(() => {
    loadTab(tab).catch((err) => setError(err.message));
  }, [tab, loadTab]);

  async function moderate(restaurant, payload) {
    try {
      await api.patch(`/api/admin/restaurants/${restaurant.id}`, payload);
      await loadTab("restaurants");
      await loadStats();
      flash("Restaurant updated");
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateUser(user, payload) {
    try {
      await api.patch(`/api/admin/users/${user.id}`, payload);
      await loadTab("users");
      flash("User updated");
    } catch (err) {
      setError(err.message);
    }
  }

  async function setOrderStatus(order, status) {
    try {
      setError("");
      await api.patch(`/api/admin/orders/${order.id}/status`, { status });
      await Promise.all([loadTab("orders"), loadStats()]);
      flash("Order status updated");
    } catch (err) {
      setError(err.message);
      await loadTab("orders").catch(() => {});
    }
  }

  async function deleteOrder(order) {
    const ok = window.confirm(
      `Delete order ${order.orderNumber}? This cannot be undone.`
    );
    if (!ok) return;
    try {
      setError("");
      await api.delete(`/api/admin/orders/${order.id}`);
      await Promise.all([loadTab("orders"), loadStats()]);
      flash("Order deleted");
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleReview(review) {
    try {
      await api.patch(`/api/admin/reviews/${review.id}`, { isHidden: !review.isHidden });
      await loadTab("reviews");
    } catch (err) {
      setError(err.message);
    }
  }

  async function createCoupon(event) {
    event.preventDefault();
    try {
      await api.post("/api/admin/coupons", {
        code: couponForm.code.trim().toUpperCase(),
        type: couponForm.type,
        value: Number(couponForm.value),
        minSubtotal: Number(couponForm.minSubtotal) || 0,
        maxDiscount: couponForm.maxDiscount ? Number(couponForm.maxDiscount) : null,
        usageLimit: couponForm.usageLimit ? Number(couponForm.usageLimit) : null,
        isActive: couponForm.isActive,
      });
      setCouponModal(false);
      setCouponForm(EMPTY_COUPON);
      await loadTab("coupons");
      flash("Coupon created");
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleCoupon(coupon) {
    await api.patch(`/api/admin/coupons/${coupon.id}`, { isActive: !coupon.isActive });
    await loadTab("coupons");
  }

  async function saveSettings(event) {
    event.preventDefault();
    try {
      const data = await api.put("/api/admin/settings", {
        platformCommissionPercent: Number(settings.platformCommissionPercent),
        supportPhone: settings.supportPhone,
        supportEmail: settings.supportEmail,
      });
      setSettings({
        platformCommissionPercent: data.settings.platformCommissionPercent ?? 10,
        supportPhone: data.settings.supportPhone ?? "",
        supportEmail: data.settings.supportEmail ?? "",
      });
      flash("Platform settings saved");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <Loader label="Loading platform data…" />;

  return (
    <div className="page dash-page">
      {notice ? <div className="toast">{notice}</div> : null}

      <header className="page-head">
        <div>
          <span className="section-kicker">PLATFORM CONTROL</span>
          <h1>
            Admin <span>dashboard</span>
          </h1>
          <p className="page-sub">
            Real numbers from PostgreSQL — {stats?.totals.users ?? 0} users,{" "}
            {stats?.totals.restaurants ?? 0} restaurants.
          </p>
        </div>
        <span className="badge success">
          <ShieldCheck size={14} /> ADMIN
        </span>
      </header>

      {error ? <p className="form-error">{error}</p> : null}

      <DashboardTabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === "overview" ? (
        <>
          <div className="stat-grid">
            <StatCard label="Total users" value={stats?.totals.users ?? 0} />
            <StatCard label="Restaurants" value={stats?.totals.restaurants ?? 0} />
            <StatCard label="Orders" value={stats?.totals.orders ?? 0} />
            <StatCard label="Revenue" value={money(stats?.totals.revenue)} hint="Excluding cancelled" />
          </div>

          <div className="split-panels">
            <section className="panel">
              <h2>Revenue · last 7 days</h2>
              <RevenueChart data={stats?.last7Days || []} />
            </section>
            <section className="panel">
              <h2>Today</h2>
              <ul className="rank-list">
                <li>
                  <span>Orders today</span>
                  <strong>{stats?.today.orders ?? 0}</strong>
                </li>
                <li>
                  <span>Revenue today</span>
                  <strong>{money(stats?.today.revenue)}</strong>
                </li>
                <li>
                  <span>Awaiting approval</span>
                  <strong>{stats?.totals.pendingApprovals ?? 0}</strong>
                </li>
              </ul>
              <h3 className="sub-heading">Status breakdown</h3>
              <ul className="simple-list">
                {(stats?.statusBreakdown || []).map((row) => (
                  <li key={row.status}>
                    <StatusBadge status={row.status} />
                    <strong>{row.count}</strong>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section className="panel">
            <h2>Recent orders</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Restaurant</th>
                    <th>Status</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(stats?.recentOrders || []).map((order) => (
                    <tr key={order.id}>
                      <td>{order.orderNumber}</td>
                      <td>{order.user?.name}</td>
                      <td>{order.restaurant?.name}</td>
                      <td>
                        <span className={`badge ${statusTone(order.status)}`}>
                          {ORDER_STATUS_LABELS[order.status]}
                        </span>
                      </td>
                      <td>{money(order.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}

      {tab === "restaurants" ? (
        <section className="panel">
          <h2>Restaurants ({restaurants.length})</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Restaurant</th>
                  <th>Owner</th>
                  <th>City</th>
                  <th>Approved</th>
                  <th>Active</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {restaurants.map((restaurant) => (
                  <tr key={restaurant.id}>
                    <td>
                      <strong>{restaurant.name}</strong>
                      <em>{restaurant.cuisine}</em>
                    </td>
                    <td>{restaurant.owner?.user?.email || "—"}</td>
                    <td>{restaurant.city}</td>
                    <td>
                      <span className={`badge ${restaurant.isApproved ? "success" : "warning"}`}>
                        {restaurant.isApproved ? "Approved" : "Pending"}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${restaurant.isActive ? "success" : "danger"}`}>
                        {restaurant.isActive ? "Live" : "Suspended"}
                      </span>
                    </td>
                    <td className="row-actions">
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => moderate(restaurant, { isApproved: !restaurant.isApproved })}
                      >
                        {restaurant.isApproved ? "Unapprove" : "Approve"}
                      </button>
                      <button
                        type="button"
                        className="link-btn danger"
                        onClick={() => moderate(restaurant, { isActive: !restaurant.isActive })}
                      >
                        {restaurant.isActive ? "Suspend" : "Reactivate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {tab === "users" ? (
        <section className="panel">
          <h2>Users ({users.length})</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Orders</th>
                  <th>Active</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <select
                        className="inline-select-input"
                        value={user.role}
                        onChange={(event) => updateUser(user, { role: event.target.value })}
                      >
                        <option value="CUSTOMER">Customer</option>
                        <option value="RESTAURANT_OWNER">Restaurant owner</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </td>
                    <td>{user._count?.orders ?? 0}</td>
                    <td>
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={user.isActive}
                          onChange={() => updateUser(user, { isActive: !user.isActive })}
                        />
                        <span />
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {tab === "orders" ? (
        <section className="panel">
          <h2>Orders ({orders.length})</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Restaurant</th>
                  <th>Placed</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.orderNumber}</td>
                    <td>{order.user?.name}</td>
                    <td>{order.restaurant?.name}</td>
                    <td>{formatDate(order.placedAt)}</td>
                    <td>{money(order.total)}</td>
                    <td>
                      <select
                        className="inline-select-input"
                        value={order.status}
                        onChange={(event) => setOrderStatus(order, event.target.value)}
                      >
                        {ORDER_STATUS_FLOW.map((status) => (
                          <option key={status} value={status}>
                            {ORDER_STATUS_LABELS[status]}
                          </option>
                        ))}
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </td>
                    <td className="row-actions">
                      <button
                        type="button"
                        className="link-btn danger"
                        onClick={() => deleteOrder(order)}
                        title="Delete order"
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {tab === "reviews" ? (
        <section className="panel">
          <h2>Reviews ({reviews.length})</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Restaurant</th>
                  <th>Customer</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => (
                  <tr key={review.id}>
                    <td>{review.restaurant?.name}</td>
                    <td>{review.user?.name}</td>
                    <td>{review.rating} ★</td>
                    <td>{review.comment || "—"}</td>
                    <td className="row-actions">
                      <button type="button" className="link-btn" onClick={() => toggleReview(review)}>
                        {review.isHidden ? "Unhide" : "Hide"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {tab === "coupons" ? (
        <section className="panel">
          <div className="panel-head">
            <h2>Coupons</h2>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setCouponModal(true)}>
              <Plus size={14} /> New coupon
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Min. order</th>
                  <th>Used</th>
                  <th>Active</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((coupon) => (
                  <tr key={coupon.id}>
                    <td>
                      <strong>{coupon.code}</strong>
                    </td>
                    <td>
                      {coupon.type === "PERCENT" ? `${coupon.value}%` : money(coupon.value)}
                    </td>
                    <td>{money(coupon.minSubtotal)}</td>
                    <td>{coupon.usedCount}</td>
                    <td>
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={coupon.isActive}
                          onChange={() => toggleCoupon(coupon)}
                        />
                        <span />
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {tab === "settings" && settings ? (
        <section className="panel">
          <h2>Platform settings</h2>
          <form className="form-grid" onSubmit={saveSettings}>
            <label>
              Platform commission (%)
              <input
                type="number"
                min="0"
                max="100"
                value={settings.platformCommissionPercent}
                onChange={(event) =>
                  setSettings({ ...settings, platformCommissionPercent: event.target.value })
                }
              />
            </label>
            <label>
              Support phone
              <input
                value={settings.supportPhone}
                onChange={(event) => setSettings({ ...settings, supportPhone: event.target.value })}
              />
            </label>
            <label className="span-2">
              Support email
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(event) => setSettings({ ...settings, supportEmail: event.target.value })}
              />
            </label>
            <button type="submit" className="btn btn-primary span-2">
              Save settings
            </button>
          </form>
        </section>
      ) : null}

      <Modal
        open={couponModal}
        title="New coupon"
        onClose={() => setCouponModal(false)}
        footer={
          <button type="submit" form="coupon-form" className="btn btn-primary">
            Create coupon
          </button>
        }
      >
        <form id="coupon-form" className="form" onSubmit={createCoupon}>
          <label>
            Code
            <input
              required
              value={couponForm.code}
              onChange={(event) => setCouponForm({ ...couponForm, code: event.target.value.toUpperCase() })}
              placeholder="EID2026"
            />
          </label>
          <div className="form-grid">
            <label>
              Type
              <select
                value={couponForm.type}
                onChange={(event) => setCouponForm({ ...couponForm, type: event.target.value })}
              >
                <option value="PERCENT">Percentage</option>
                <option value="FLAT">Flat amount</option>
              </select>
            </label>
            <label>
              Value
              <input
                required
                type="number"
                min="1"
                value={couponForm.value}
                onChange={(event) => setCouponForm({ ...couponForm, value: event.target.value })}
              />
            </label>
            <label>
              Min. subtotal
              <input
                type="number"
                min="0"
                value={couponForm.minSubtotal}
                onChange={(event) =>
                  setCouponForm({ ...couponForm, minSubtotal: event.target.value })
                }
              />
            </label>
            <label>
              Max discount
              <input
                type="number"
                min="0"
                value={couponForm.maxDiscount}
                onChange={(event) =>
                  setCouponForm({ ...couponForm, maxDiscount: event.target.value })
                }
              />
            </label>
          </div>
        </form>
      </Modal>
    </div>
  );
}
