import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Check, Clock, MapPin, Phone, RefreshCw, X } from "lucide-react";
import { api } from "../lib/api";
import { ORDER_STATUS_FLOW, ORDER_STATUS_LABELS, formatDate, money, statusTone } from "../lib/format";
import { Loader } from "../components/ui/Loader";
import { useSeo } from "../lib/seo";

export default function OrderDetail() {
  useSeo({ title: "Order Details", noindex: true });
  const { id } = useParams();
  const [params] = useSearchParams();
  const justPlaced = params.get("placed") === "1";
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await api.get(`/api/orders/${id}`);
      setOrder(data.order);
      setError("");
    } catch (err) {
      if (!silent) setError(err.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // Pick up admin/owner status changes without a manual refresh.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") load(true);
    };
    const timer = setInterval(refresh, 5000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load]);

  async function cancelOrder() {
    if (!window.confirm("Cancel this order?")) return;
    setCancelling(true);
    try {
      const data = await api.patch(`/api/orders/${id}/cancel`, { note: "Cancelled by customer" });
      setOrder(data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setCancelling(false);
    }
  }

  if (loading) return <Loader label="Loading order…" />;
  if (error && !order) {
    return (
      <div className="page narrow">
        <div className="empty-state">
          <h3>Order not available</h3>
          <p>{error}</p>
          <Link to="/account" className="btn btn-primary">
            My orders
          </Link>
        </div>
      </div>
    );
  }

  const canCancel = ["PENDING", "CONFIRMED"].includes(order.status);
  const activeIndex = ORDER_STATUS_FLOW.indexOf(order.status);

  return (
    <div className="page narrow order-page">
      {justPlaced ? (
        <div className="success-banner">
          <Check size={20} />
          <div>
            <strong>Order placed successfully</strong>
            <span>
              {order.orderNumber} is with {order.restaurant.name}. Payment is cash on delivery.
            </span>
          </div>
        </div>
      ) : null}

      <header className="page-head">
        <div>
          <span className="section-kicker">ORDER {order.orderNumber}</span>
          <h1>{ORDER_STATUS_LABELS[order.status]}</h1>
          <p className="page-sub">Placed {formatDate(order.placedAt)}</p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => load()}>
            <RefreshCw size={14} /> Refresh
          </button>
          {canCancel ? (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={cancelOrder}
              disabled={cancelling}
            >
              <X size={14} /> Cancel order
            </button>
          ) : null}
        </div>
      </header>

      {order.status === "CANCELLED" ? (
        <p className="form-error">
          This order was cancelled. If money was taken, the refund status is shown below.
        </p>
      ) : (
        <ol className="status-tracker">
          {ORDER_STATUS_FLOW.map((status, index) => (
            <li
              key={status}
              className={
                index < activeIndex ? "is-done" : index === activeIndex ? "is-current" : ""
              }
            >
              <span className="status-dot">{index < activeIndex ? <Check size={12} /> : index + 1}</span>
              <span>{ORDER_STATUS_LABELS[status]}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="order-grid">
        <section className="panel">
          <h2>Order items</h2>
          <ul className="summary-items">
            {order.items.map((item) => (
              <li key={item.id}>
                <span>
                  {item.quantity} × {item.name}
                </span>
                <strong>{money(item.lineTotal)}</strong>
              </li>
            ))}
          </ul>
          <div className="totals">
            <div className="summary-row">
              <span>Subtotal</span>
              <strong>{money(order.subtotal)}</strong>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <strong>{money(order.deliveryFee)}</strong>
            </div>
            {order.discount ? (
              <div className="summary-row discount">
                <span>Discount</span>
                <strong>− {money(order.discount)}</strong>
              </div>
            ) : null}
            <div className="summary-row total">
              <span>Total</span>
              <strong>{money(order.total)}</strong>
            </div>
          </div>
        </section>

        <section className="panel">
          <h2>Delivery details</h2>
          <ul className="detail-list">
            <li>
              <MapPin size={15} /> {order.deliveryAddress}, {order.city}
            </li>
            <li>
              <Phone size={15} /> {order.customerPhone}
            </li>
            <li>
              <Clock size={15} /> {order.deliveryMethod.replaceAll("_", " ")}
              {order.estimatedMinutes ? ` · ~${order.estimatedMinutes} min` : ""}
            </li>
            <li>
              Payment: {order.payment?.method.replaceAll("_", " ")} ·{" "}
              <span className={`badge ${statusTone(order.payment?.status)}`}>
                {order.payment?.status}
              </span>
            </li>
          </ul>
          {order.notes ? <p className="form-hint">Notes: {order.notes}</p> : null}

          <h3 className="sub-heading">Status history</h3>
          <ul className="timeline">
            {order.statusHistory.map((entry) => (
              <li key={entry.id}>
                <span className="badge ghost">{ORDER_STATUS_LABELS[entry.status]}</span>
                <span>{formatDate(entry.createdAt)}</span>
                {entry.note ? <em>{entry.note}</em> : null}
              </li>
            ))}
          </ul>

          <Link to={`/restaurant/${order.restaurant.slug}`} className="link-btn">
            View {order.restaurant.name}
          </Link>
        </section>
      </div>
    </div>
  );
}
