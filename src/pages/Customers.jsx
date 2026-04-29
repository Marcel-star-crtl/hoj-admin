import React, { useEffect, useState, useCallback } from "react";
import { Search, Users, ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { AdminAPI } from "../services/api";
import { useToastCtx } from "../context/ToastContext";

export default function Customers() {
  const toast   = useToastCtx();
  const [users, setUsers]   = useState([]);
  const [meta, setMeta]     = useState({ total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage]     = useState(1);
  const LIMIT = 20;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await AdminAPI.getUsers({ page, limit: LIMIT });
      setUsers(res.users || []);
      setMeta(res.meta || { total: 0 });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const filtered = users.filter((u) =>
    !search ||
    `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil((meta.total || 0) / LIMIT);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Customers</h1>
        <p className="page-subtitle">{meta.total} registered accounts</p>
      </div>

      <div className="orders-toolbar">
        <div className="search-box">
          <Search size={14} />
          <input
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {loading ? (
          <div className="page-loading" style={{ minHeight: 200 }}><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <Users size={36} strokeWidth={1} />
            <p>No customers yet.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Verified</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: "50%",
                        background: "var(--gold-bg)", border: "1px solid var(--gold-dim)",
                        color: "var(--gold)", fontSize: "0.68rem", fontWeight: 600,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0
                      }}>
                        {u.firstName?.[0]}{u.lastName?.[0]}
                      </div>
                      <div>
                        <div style={{ color: "var(--white)" }}>{u.firstName} {u.lastName}</div>
                      </div>
                    </div>
                  </td>
                  <td className="muted">{u.email}</td>
                  <td className="muted">{u.phone || "—"}</td>
                  <td>
                    {u.role === "admin"
                      ? <span className="badge badge-gold"><ShieldCheck size={10} /> Admin</span>
                      : <span className="badge badge-muted">Customer</span>
                    }
                  </td>
                  <td>
                    {u.isVerified
                      ? <span className="badge badge-green">Verified</span>
                      : <span className="badge badge-amber">Pending</span>
                    }
                  </td>
                  <td className="muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft size={14} /></button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button key={p} className={p === page ? "active" : ""} onClick={() => setPage(p)}>{p}</button>
          ))}
          <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}><ChevronRight size={14} /></button>
        </div>
      )}
    </div>
  );
}
