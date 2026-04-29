import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Truck, CheckCircle, XCircle, Clock, Package } from "lucide-react";
import { OrdersAPI } from "../services/api";
import { useToastCtx } from "../context/ToastContext";

const STATUS_FLOW = ["pending", "confirmed", "processing", "shipped", "delivered"];
const statusBadge = (s) => {
  const m = { pending: "badge-amber", confirmed: "badge-blue", processing: "badge-blue", shipped: "badge-green", delivered: "badge-green", cancelled: "badge-red" };
  return <span className={`badge ${m[s] || "badge-muted"}`}>{s}</span>;
};

export default function OrderDetail() {
  const { id } = useParams();
  const toast  = useToastCtx();
  const [order, setOrder]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [statusForm, setStatusForm] = useState({ orderStatus: "", trackingNumber: "", trackingUrl: "", note: "" });

  useEffect(() => {
    OrdersAPI.getById(id)
      .then(({ order }) => { setOrder(order); setStatusForm((f) => ({ ...f, orderStatus: order.orderStatus })); })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleStatusUpdate = async () => {
    if (!statusForm.orderStatus) return;
    setUpdating(true);
    try {
      const { order: updated } = await OrdersAPI.updateStatus(id, statusForm);
      setOrder(updated);
      toast.success("Order status updated.");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;
  if (!order) return <div className="empty-state"><p>Order not found.</p><Link to="/orders" className="btn btn-outline btn-sm">Back to Orders</Link></div>;

  const currentStep = STATUS_FLOW.indexOf(order.orderStatus);

  return (
    <div>
      <div className="page-header" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <Link to="/orders" className="btn btn-ghost btn-icon btn-sm"><ArrowLeft size={16} /></Link>
        <div>
          <h1 className="page-title" style={{ fontFamily: "var(--font-mono)", fontSize: "1.3rem" }}>{order.orderNumber}</h1>
          <p className="page-subtitle">{new Date(order.createdAt).toLocaleString()} · {order.paymentMethod}</p>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: "0.5rem" }}>
          {statusBadge(order.orderStatus)}
          <span className={`badge ${order.paymentStatus === "paid" ? "badge-green" : "badge-amber"}`}>{order.paymentStatus}</span>
        </div>
      </div>

      {/* Status timeline */}
      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <p className="card-title" style={{ marginBottom: "1.25rem" }}>Order Timeline</p>
        <div className="order-timeline">
          {STATUS_FLOW.map((s, i) => (
            <div key={s} className={`timeline-step ${i <= currentStep ? "done" : ""} ${i === currentStep ? "current" : ""}`}>
              <div className="timeline-dot">
                {i < currentStep ? <CheckCircle size={14} /> : i === currentStep ? <Clock size={14} /> : <div className="timeline-empty-dot" />}
              </div>
              <span className="timeline-label">{s.charAt(0).toUpperCase() + s.slice(1)}</span>
              {i < STATUS_FLOW.length - 1 && <div className="timeline-line" />}
            </div>
          ))}
          {order.orderStatus === "cancelled" && (
            <div className="timeline-step cancelled">
              <div className="timeline-dot"><XCircle size={14} /></div>
              <span className="timeline-label">Cancelled</span>
            </div>
          )}
        </div>
      </div>

      <div className="order-detail-grid">
        {/* Left col */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

          {/* Items */}
          <div className="card">
            <p className="card-title" style={{ marginBottom: "1rem" }}>Items ({order.items.length})</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              {order.items.map((item, i) => (
                <div key={i} style={{ display: "flex", gap: "0.85rem", alignItems: "center" }}>
                  <img src={item.image} alt={item.title} style={{ width: 52, height: 65, objectFit: "cover", borderRadius: "var(--radius-sm)", background: "var(--panel)", flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <p style={{ color: "var(--white)", fontFamily: "var(--font-serif)", marginBottom: 2 }}>{item.title}</p>
                    {item.selectedSize && <p style={{ fontSize: "0.72rem", color: "var(--muted)" }}>Size: {item.selectedSize}</p>}
                    <p style={{ fontSize: "0.75rem", color: "var(--muted)" }}>×{item.quantity}</p>
                  </div>
                  <span className="mono" style={{ color: "var(--gold)" }}>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div style={{ borderTop: "1px solid var(--border)", marginTop: "1rem", paddingTop: "1rem" }}>
              {[["Subtotal", `$${order.subtotal?.toFixed(2)}`], ["Shipping", `$${order.shippingCost?.toFixed(2)}`], ["Tax", `$${order.tax?.toFixed(2)}`]].map(([l, v]) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", color: "var(--muted)", marginBottom: "0.4rem" }}>
                  <span>{l}</span><span className="mono">{v}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 500, marginTop: "0.5rem", paddingTop: "0.5rem", borderTop: "1px solid var(--border)" }}>
                <span>Total</span>
                <span className="mono gold">${order.total?.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Update status */}
          <div className="card">
            <p className="card-title" style={{ marginBottom: "1rem" }}>Update Status</p>
            <div className="form-row" style={{ marginBottom: "1rem" }}>
              <div className="form-group">
                <label className="form-label">Order Status</label>
                <select className="form-select" value={statusForm.orderStatus} onChange={(e) => setStatusForm({ ...statusForm, orderStatus: e.target.value })}>
                  {["pending","confirmed","processing","shipped","delivered","cancelled"].map((s) => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tracking Number</label>
                <input className="form-input" placeholder="e.g. 1Z999AA10123456784" value={statusForm.trackingNumber} onChange={(e) => setStatusForm({ ...statusForm, trackingNumber: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Tracking URL (optional)</label>
              <input className="form-input" placeholder="https://track.courier.com/..." value={statusForm.trackingUrl} onChange={(e) => setStatusForm({ ...statusForm, trackingUrl: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Internal Note</label>
              <input className="form-input" placeholder="Note for status history…" value={statusForm.note} onChange={(e) => setStatusForm({ ...statusForm, note: e.target.value })} />
            </div>
            <button className="btn btn-gold" onClick={handleStatusUpdate} disabled={updating}>
              {updating ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <><Truck size={14} /> Update Order</>}
            </button>
          </div>
        </div>

        {/* Right col */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Customer */}
          <div className="card">
            <p className="card-title" style={{ marginBottom: "1rem" }}>Customer</p>
            <p style={{ color: "var(--white)", marginBottom: "0.25rem" }}>{order.customer.firstName} {order.customer.lastName}</p>
            <p style={{ color: "var(--muted)", fontSize: "0.82rem" }}>{order.customer.email}</p>
            {order.customer.phone && <p style={{ color: "var(--muted)", fontSize: "0.82rem" }}>{order.customer.phone}</p>}
          </div>

          {/* Shipping */}
          <div className="card">
            <p className="card-title" style={{ marginBottom: "1rem" }}>
              <Package size={14} style={{ display: "inline", marginRight: 6 }} />
              Shipping Address
            </p>
            <p style={{ color: "var(--white)", fontSize: "0.85rem", lineHeight: 1.8 }}>
              {order.shippingAddress.address}<br />
              {order.shippingAddress.city}, {order.shippingAddress.zip}<br />
              {order.shippingAddress.country}
            </p>
            <div style={{ marginTop: "0.75rem", paddingTop: "0.75rem", borderTop: "1px solid var(--border)" }}>
              <span className="badge badge-muted">{order.shippingMethod}</span>
            </div>
          </div>

          {/* Status history */}
          <div className="card">
            <p className="card-title" style={{ marginBottom: "1rem" }}>Status History</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              {(order.statusHistory || []).slice().reverse().map((h, i) => (
                <div key={i} style={{ display: "flex", gap: "0.65rem", fontSize: "0.78rem" }}>
                  <span style={{ color: "var(--muted)", whiteSpace: "nowrap" }}>{new Date(h.timestamp).toLocaleDateString()}</span>
                  <span className="badge badge-muted" style={{ fontSize: "0.62rem" }}>{h.status}</span>
                  {h.note && <span style={{ color: "var(--muted)" }}>{h.note}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
