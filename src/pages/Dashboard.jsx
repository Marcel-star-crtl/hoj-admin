import React, { useEffect, useState } from "react";
import {
  DollarSign, ShoppingBag, Package, Users,
  PenSquare, TrendingUp, ArrowRight
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";
import { Link } from "react-router-dom";
import { AdminAPI, OrdersAPI } from "../services/api";
import "./Dashboard.css";

// ── Placeholder chart data (replace with real time-series from backend) ───
const revenueData = [
  { month: "Oct", revenue: 1240 }, { month: "Nov", revenue: 1890 },
  { month: "Dec", revenue: 3200 }, { month: "Jan", revenue: 2100 },
  { month: "Feb", revenue: 2750 }, { month: "Mar", revenue: 3600 },
];
const categoryData = [
  { name: "Art",   sales: 68 },
  { name: "Wears", sales: 32 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "var(--card)", border: "1px solid var(--border)",
      borderRadius: "var(--radius-sm)", padding: "8px 12px", fontSize: 12
    }}>
      <p style={{ color: "var(--muted)", marginBottom: 2 }}>{label}</p>
      <p style={{ color: "var(--gold)" }}>${payload[0].value.toLocaleString()}</p>
    </div>
  );
};

const OrderStatusBadge = ({ status }) => {
  const map = {
    pending:    "badge-amber",
    confirmed:  "badge-blue",
    processing: "badge-blue",
    shipped:    "badge-green",
    delivered:  "badge-green",
    cancelled:  "badge-red",
  };
  return <span className={`badge ${map[status] || "badge-muted"}`}>{status}</span>;
};

export default function Dashboard() {
  const [stats, setStats]   = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, ordersRes] = await Promise.all([
          AdminAPI.getStats(),
          OrdersAPI.getAll({ limit: 6, page: 1 }),
        ]);
        setStats(statsRes.stats);
        setOrders(ordersRes.data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;

  const s = stats || {};

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back — here's what's happening at House of Joy.</p>
      </div>

      {/* ── Stat Cards ──────────────────────────────────────────────────── */}
      <div className="dashboard__stats">
        <div className="stat-card">
          <p className="stat-card__label">Total Revenue</p>
          <p className="stat-card__value">${(s.revenue?.total || 0).toLocaleString()}</p>
          <p className="stat-card__sub gold">+${(s.revenue?.last30Days || 0).toLocaleString()} this month</p>
          <div className="stat-card__icon" style={{ background: "var(--gold-bg)" }}>
            <DollarSign size={18} color="var(--gold)" />
          </div>
        </div>
        <div className="stat-card">
          <p className="stat-card__label">Total Orders</p>
          <p className="stat-card__value">{s.orders?.total || 0}</p>
          <p className="stat-card__sub">{s.orders?.last30Days || 0} in last 30 days</p>
          <div className="stat-card__icon" style={{ background: "var(--blue-bg)" }}>
            <ShoppingBag size={18} color="var(--blue)" />
          </div>
        </div>
        <div className="stat-card">
          <p className="stat-card__label">Active Products</p>
          <p className="stat-card__value">{s.products || 0}</p>
          <p className="stat-card__sub">In catalogue</p>
          <div className="stat-card__icon" style={{ background: "var(--green-bg)" }}>
            <Package size={18} color="var(--green)" />
          </div>
        </div>
        <div className="stat-card">
          <p className="stat-card__label">Customers</p>
          <p className="stat-card__value">{s.users || 0}</p>
          <p className="stat-card__sub">Registered accounts</p>
          <div className="stat-card__icon" style={{ background: "rgba(167,139,250,0.1)" }}>
            <Users size={18} color="#a78bfa" />
          </div>
        </div>
      </div>

      {/* ── Charts ──────────────────────────────────────────────────────── */}
      <div className="dashboard__charts">
        <div className="card dashboard__chart-main">
          <div className="card-header">
            <div>
              <p className="card-title">Revenue Overview</p>
              <p className="card-subtitle">Monthly revenue — last 6 months</p>
            </div>
            <TrendingUp size={16} color="var(--gold)" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#c9a84c" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#c9a84c" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="var(--gold)" strokeWidth={2} fill="url(#revenueGrad)" dot={false} activeDot={{ r: 4, fill: "var(--gold)" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card dashboard__chart-side">
          <div className="card-header">
            <div>
              <p className="card-title">Sales by Category</p>
              <p className="card-subtitle">Art vs Wears</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={categoryData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                formatter={(v) => [`${v}%`, "Share"]}
                contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 4, fontSize: 12 }}
                labelStyle={{ color: "var(--muted)" }}
                itemStyle={{ color: "var(--gold)" }}
              />
              <Bar dataKey="sales" fill="var(--gold)" radius={[4, 4, 0, 0]} maxBarSize={60} />
            </BarChart>
          </ResponsiveContainer>

          {/* Commission alert */}
          {s.openCommissions > 0 && (
            <div className="commission-alert">
              <PenSquare size={14} color="var(--amber)" />
              <span><strong style={{ color: "var(--amber)" }}>{s.openCommissions}</strong> open commission{s.openCommissions > 1 ? "s" : ""} awaiting review</span>
              <Link to="/commissions" style={{ color: "var(--amber)", marginLeft: "auto", fontSize: "0.75rem" }}>
                View <ArrowRight size={12} style={{ display: "inline" }} />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* ── Top Products ─────────────────────────────────────────────────── */}
      {s.topProducts?.length > 0 && (
        <div className="dashboard__bottom">
          <div className="card">
            <div className="card-header">
              <p className="card-title">Top Selling Products</p>
              <Link to="/products" className="btn btn-ghost btn-sm">View All</Link>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Units Sold</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {s.topProducts.map((p) => (
                  <tr key={p._id}>
                    <td style={{ color: "var(--white)", fontFamily: "var(--font-serif)" }}>{p.title}</td>
                    <td className="mono">{p.salesCount}</td>
                    <td className="mono gold">${(p.price * p.salesCount).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Recent Orders ────────────────────────────────────────────────── */}
      <div className="card" style={{ marginTop: "1.5rem" }}>
        <div className="card-header">
          <p className="card-title">Recent Orders</p>
          <Link to="/orders" className="btn btn-ghost btn-sm">View All <ArrowRight size={13} /></Link>
        </div>
        {orders.length === 0 ? (
          <div className="empty-state" style={{ padding: "2rem" }}>
            <ShoppingBag size={32} strokeWidth={1} />
            <p>No orders yet.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td><Link to={`/orders/${o._id}`} className="mono" style={{ color: "var(--gold)" }}>{o.orderNumber}</Link></td>
                  <td>{o.customer.firstName} {o.customer.lastName}</td>
                  <td className="muted">{o.items.length} item{o.items.length > 1 ? "s" : ""}</td>
                  <td className="mono">${o.total.toFixed(2)}</td>
                  <td><OrderStatusBadge status={o.orderStatus} /></td>
                  <td className="muted">{new Date(o.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
