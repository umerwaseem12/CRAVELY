import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Banknote,
  ExternalLink,
  FileText,
  LayoutDashboard,
  Mail,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { api } from "../lib/api";
import { useSeo } from "../lib/seo";
import { useAuth } from "../context/AuthContext";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_LABELS,
  formatDate,
  initials,
  money,
  statusTone,
} from "../lib/format";
import { Loader } from "../components/ui/Loader";
import {
  RevenueChart,
  StatCard,
  StatusBadge,
} from "../components/dashboard/Widgets";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, hint: "Platform summary" },
  { id: "users", label: "Users", icon: Users, hint: "Customers, owners and admins" },
  { id: "orders", label: "Orders", icon: ShoppingBag, hint: "Track and update live orders" },
  { id: "reviews", label: "Reviews", icon: Star, hint: "Moderate customer feedback" },
  { id: "messages", label: "Messages", icon: Mail, hint: "Contact form messages" },
  { id: "blog", label: "Blog", icon: FileText, hint: "Write and publish blog posts", to: "/admin/blog" },
  { id: "settings", label: "Settings", icon: Settings, hint: "Platform configuration" },
];

export default function AdminDashboard() {
  useSeo({ title: "Admin Dashboard", noindex: true });
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState({});
  const [sendingReply, setSendingReply] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const activeTab = TABS.find((item) => item.id === tab) || TABS[0];

  const flash = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(""), 2500);
  };

  const loadStats = useCallback(async () => {
    const data = await api.get("/api/admin/stats");
    setStats(data);
  }, []);

  const loadTab = useCallback(async (nextTab) => {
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
    if (nextTab === "messages") {
      const data = await api.get("/api/admin/contact-messages?limit=50");
      setMessages(data.messages || []);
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

  function selectTab(nextTab) {
    setTab(nextTab);
    setSidebarOpen(false);
  }

  function handleLogout() {
    logout();
    navigate("/");
  }

  async function updateUser(userRow, payload) {
    try {
      await api.patch(`/api/admin/users/${userRow.id}`, payload);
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

  async function deleteMessage(msg) {
    const ok = window.confirm("Delete this message? This cannot be undone.");
    if (!ok) return;
    try {
      setError("");
      await api.delete(`/api/admin/contact-messages/${msg.id}`);
      await loadTab("messages");
      flash("Message deleted");
    } catch (err) {
      setError(err.message);
    }
  }

  async function sendReply(msg) {
    const text = (replyText[msg.id] || "").trim();
    if (!text) return;
    try {
      setError("");
      setSendingReply(msg.id);
      await api.post(`/api/admin/contact-messages/${msg.id}/reply`, { reply: text });
      setReplyText((prev) => ({ ...prev, [msg.id]: "" }));
      await loadTab("messages");
      flash("Reply sent");
    } catch (err) {
      setError(err.message);
    } finally {
      setSendingReply(null);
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

  return (
    <div className="admin-portal">
      <aside className={`admin-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="admin-brand">
          <Link to="/" className="logo" aria-label="CRAVELY home">
            CRA<span>VE</span>LY<span className="logo-dot">.</span>
          </Link>
          <span className="admin-brand-tag">Admin Panel</span>
        </div>

        <nav className="admin-nav" aria-label="Admin sections">
          <span className="admin-nav-label">Manage</span>
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            if (item.to) {
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  className="admin-nav-item"
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </Link>
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                className={`admin-nav-item ${active ? "is-active" : ""}`}
                aria-current={active ? "page" : undefined}
                onClick={() => selectTab(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-foot">
          <Link to="/" className="admin-side-link">
            <ExternalLink size={16} /> View store
          </Link>
          <button type="button" className="admin-side-link" onClick={handleLogout}>
            <LogOut size={16} /> Sign out
          </button>
          <div className="admin-user">
            <span className="avatar">{initials(user?.name || "Admin")}</span>
            <div>
              <strong>{user?.name || "Admin"}</strong>
              <span>{user?.email || ""}</span>
            </div>
          </div>
        </div>
      </aside>

      {sidebarOpen ? (
        <button
          type="button"
          className="admin-overlay"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-menu-btn"
            aria-label="Toggle admin menu"
            onClick={() => setSidebarOpen((open) => !open)}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="admin-topbar-title">
            <h1>{activeTab.label}</h1>
            <p>{activeTab.hint}</p>
          </div>
          <div className="admin-topbar-actions">
            <Link to="/" className="btn btn-ghost btn-sm admin-store-link">
              <ExternalLink size={14} /> View store
            </Link>
            <span className="badge success">
              <ShieldCheck size={14} /> ADMIN
            </span>
          </div>
        </header>

        <div className="admin-content">
          {notice ? <div className="toast admin-toast">{notice}</div> : null}
          {error ? <p className="form-error">{error}</p> : null}

          {loading ? (
            <Loader label="Loading platform data…" />
          ) : (
            <>
              {tab === "overview" ? (
                <div className="admin-overview">
                  <div className="stat-grid admin-stat-grid">
                    <StatCard
                      label="Total users"
                      value={stats?.totals.users ?? 0}
                      hint="Registered accounts"
                      icon={<Users size={18} />}
                    />
                    <StatCard
                      label="Orders"
                      value={stats?.totals.orders ?? 0}
                      hint="All time"
                      icon={<ShoppingBag size={18} />}
                    />
                    <StatCard
                      label="Revenue"
                      value={money(stats?.totals.revenue)}
                      hint="Excluding cancelled"
                      icon={<Banknote size={18} />}
                    />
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
                            <th>Status</th>
                            <th>Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(stats?.recentOrders || []).map((order) => (
                            <tr key={order.id}>
                              <td>{order.orderNumber}</td>
                              <td>{order.user?.name}</td>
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
                </div>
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
                        {users.map((userRow) => (
                          <tr key={userRow.id}>
                            <td>{userRow.name}</td>
                            <td>{userRow.email}</td>
                            <td>
                              <select
                                className="inline-select-input"
                                value={userRow.role}
                                onChange={(event) => updateUser(userRow, { role: event.target.value })}
                              >
                                <option value="CUSTOMER">Customer</option>
                                <option value="RESTAURANT_OWNER">Restaurant owner</option>
                                <option value="ADMIN">Admin</option>
                              </select>
                            </td>
                            <td>{userRow._count?.orders ?? 0}</td>
                            <td>
                              <label className="switch">
                                <input
                                  type="checkbox"
                                  checked={userRow.isActive}
                                  onChange={() => updateUser(userRow, { isActive: !userRow.isActive })}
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
                          <th>Delivery address</th>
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
                            <td>
                              {order.customerName || order.user?.name || "—"}
                              <br />
                              <small>{order.customerPhone || order.user?.phone || ""}</small>
                            </td>
                            <td>
                              {order.deliveryAddress || "—"}
                              {order.city ? (
                                <>
                                  <br />
                                  <small>{order.city}</small>
                                </>
                              ) : null}
                            </td>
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
                          <th>Customer</th>
                          <th>Rating</th>
                          <th>Comment</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {reviews.map((review) => (
                          <tr key={review.id}>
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

              {tab === "messages" ? (
                <section className="panel">
                  <h2>Messages ({messages.length})</h2>
                  <div className="message-list">
                    {messages.map((msg) => (
                      <article key={msg.id} className="message-card">
                        <div className="message-card-head">
                          <div>
                            <strong>{msg.name}</strong>
                            <span className="message-card-email">{msg.email}</span>
                          </div>
                          <div className="message-card-meta">
                            <small>{formatDate(msg.createdAt)}</small>
                            <button
                              type="button"
                              className="link-btn danger"
                              onClick={() => deleteMessage(msg)}
                              title="Delete message"
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </div>
                        </div>
                        <p className="message-card-body">{msg.message}</p>
                        <div className="message-reply">
                          <textarea
                            className="message-reply-input"
                            rows={3}
                            placeholder="Write a reply…"
                            value={replyText[msg.id] || ""}
                            onChange={(event) =>
                              setReplyText((prev) => ({
                                ...prev,
                                [msg.id]: event.target.value,
                              }))
                            }
                          />
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => sendReply(msg)}
                            disabled={sendingReply === msg.id || !(replyText[msg.id] || "").trim()}
                          >
                            {sendingReply === msg.id ? "Sending…" : "Send reply"}
                          </button>
                        </div>
                      </article>
                    ))}
                    {messages.length === 0 ? <p className="muted">No messages yet.</p> : null}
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
            </>
          )}
        </div>
      </div>

    </div>
  );
}
