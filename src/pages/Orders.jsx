import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Search, Filter, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { OrdersAPI } from "../services/api";
import { useToastCtx } from "../context/ToastContext";

const STATUS_OPTIONS = ["", "pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
const PAYMENT_OPTIONS = ["", "pending", "paid", "failed", "refunded"];

const statusBadge = (s) => {
  const m = { pending: "badge-amber", confirmed: "badge-blue", processing: "badge-blue", shipped: "badge-green", delivered: "badge-green", cancelled: "badge-red" };
  return <span className={`badge ${m[s] || "badge-muted"}`}>{s}</span>;
};
const paymentBadge = (s) => {
  const m = { paid: "badge-green", pending: "badge-amber", failed: "badge-red", refunded: "badge-muted" };
  return <span className={`badge ${m[s] || "badge-muted"}`}>{s}</span>;
};

export default function Orders() {
  const toast = useToastCtx();
  const [orders, setOrders]   = useState([]);
  const [meta, setMeta]       = useState({ total: 0, pages: 1, page: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState("");
  const [filters, setFilters] = useState({ status: "", paymentStatus: "", page: 1, limit: 15 });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await OrdersAPI.getAll(filters);
      setOrders(res.data || []);
      setMeta(res.meta || { total: 0, pages: 1, page: 1 });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const setFilter = (key, val) => setFilters((f) => ({ ...f, [key]: val, page: 1 }));
  const setPage   = (p) => setFilters((f) => ({ ...f, page: p }));

  const filtered = orders.filter((o) =>
    !search ||
    o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
    o.customer.email.toLowerCase().includes(search.toLowerCase()) ||
    `${o.customer.firstName} ${o.customer.lastName}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header" style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">{meta.total} total orders</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="orders-toolbar">
        <div className="search-box">
          <Search size={14} />
          <input
            placeholder="Search by order #, name, or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-row">
          <Filter size={13} style={{ color: "var(--muted)" }} />
          <select className="form-select" style={{ width: "auto" }} value={filters.status} onChange={(e) => setFilter("status", e.target.value)}>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s || "All Statuses"}</option>)}
          </select>
          <select className="form-select" style={{ width: "auto" }} value={filters.paymentStatus} onChange={(e) => setFilter("paymentStatus", e.target.value)}>
            {PAYMENT_OPTIONS.map((s) => <option key={s} value={s}>{s || "All Payments"}</option>)}
          </select>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {loading ? (
          <div className="page-loading" style={{ minHeight: 200 }}><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><p>No orders found.</p></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o._id}>
                  <td><span className="mono gold">{o.orderNumber}</span></td>
                  <td>
                    <div style={{ fontWeight: 400 }}>{o.customer.firstName} {o.customer.lastName}</div>
                    <div style={{ fontSize: "0.72rem", color: "var(--muted)" }}>{o.customer.email}</div>
                  </td>
                  <td className="muted">{o.items?.length || 0}</td>
                  <td className="mono">${o.total?.toFixed(2)}</td>
                  <td>{paymentBadge(o.paymentStatus)}</td>
                  <td>{statusBadge(o.orderStatus)}</td>
                  <td className="muted">{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Link to={`/orders/${o._id}`} className="btn btn-ghost btn-icon btn-sm">
                      <Eye size={14} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button disabled={meta.page <= 1} onClick={() => setPage(meta.page - 1)}><ChevronLeft size={14} /></button>
        {Array.from({ length: Math.min(meta.pages, 7) }, (_, i) => i + 1).map((p) => (
          <button key={p} className={p === meta.page ? "active" : ""} onClick={() => setPage(p)}>{p}</button>
        ))}
        <button disabled={meta.page >= meta.pages} onClick={() => setPage(meta.page + 1)}><ChevronRight size={14} /></button>
      </div>
    </div>
  );
}
