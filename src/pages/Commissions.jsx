import React, { useEffect, useState, useCallback } from "react";
import { PenSquare, ChevronDown, ChevronUp } from "lucide-react";
import { CommissionsAPI } from "../services/api";
import { useToastCtx } from "../context/ToastContext";

const STATUS_OPTIONS = ["new", "reviewing", "quoted", "accepted", "declined", "completed"];

const statusBadge = (s) => {
  const m = {
    new: "badge-amber", reviewing: "badge-blue", quoted: "badge-blue",
    accepted: "badge-green", declined: "badge-red", completed: "badge-muted",
  };
  return <span className={`badge ${m[s] || "badge-muted"}`}>{s}</span>;
};

function CommissionRow({ commission, onUpdate }) {
  const toast = useToastCtx();
  const [open, setOpen]     = useState(false);
  const [status, setStatus] = useState(commission.status);
  const [notes, setNotes]   = useState(commission.adminNotes || "");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const { commission: updated } = await CommissionsAPI.update(commission._id, { status, adminNotes: notes });
      toast.success("Commission updated.");
      onUpdate(updated);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <tr className={open ? "commission-row-open" : ""} style={{ cursor: "pointer" }} onClick={() => setOpen((o) => !o)}>
        <td>
          <span className="mono" style={{ color: "var(--gold)", fontSize: "0.78rem" }}>{commission.referenceId}</span>
        </td>
        <td>
          <div style={{ color: "var(--white)" }}>{commission.name}</div>
          <div style={{ fontSize: "0.72rem", color: "var(--muted)" }}>{commission.email}</div>
        </td>
        <td><span className={`badge ${commission.type === "art" ? "badge-gold" : "badge-blue"}`}>{commission.type}</span></td>
        <td>{commission.budget || <span className="muted">—</span>}</td>
        <td>{commission.deadline || <span className="muted">—</span>}</td>
        <td>{statusBadge(commission.status)}</td>
        <td className="muted">{new Date(commission.createdAt).toLocaleDateString()}</td>
        <td style={{ color: "var(--muted)" }}>
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={8} style={{ padding: 0 }}>
            <div className="commission-detail">
              <div className="commission-detail__desc">
                <p className="form-label" style={{ marginBottom: "0.4rem" }}>Brief</p>
                <p style={{ fontSize: "0.85rem", color: "var(--muted)", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
                  {commission.description}
                </p>
              </div>
              <div className="commission-detail__actions">
                <div className="form-group">
                  <label className="form-label">Update Status</label>
                  <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Internal Notes</label>
                  <textarea
                    className="form-input"
                    rows={3}
                    placeholder="Add notes for this commission…"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    style={{ resize: "vertical" }}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
                <button className="btn btn-gold btn-sm" onClick={(e) => { e.stopPropagation(); save(); }} disabled={saving}>
                  {saving ? <span className="spinner" style={{ width: 12, height: 12 }} /> : "Save"}
                </button>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export default function Commissions() {
  const toast = useToastCtx();
  const [commissions, setCommissions] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [filterStatus, setFilterStatus] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await CommissionsAPI.getAll(filterStatus ? { status: filterStatus } : {});
      setCommissions(res.commissions || []);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => { load(); }, [load]);

  const handleUpdate = (updated) => {
    setCommissions((c) => c.map((x) => (x._id === updated._id ? updated : x)));
  };

  const newCount = commissions.filter((c) => c.status === "new").length;

  return (
    <div>
      <div className="page-header" style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div>
          <h1 className="page-title">Commissions</h1>
          <p className="page-subtitle">
            {commissions.length} total
            {newCount > 0 && <span className="badge badge-amber" style={{ marginLeft: "0.5rem" }}>{newCount} new</span>}
          </p>
        </div>
        <select
          className="form-select"
          style={{ width: "auto" }}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {loading ? (
          <div className="page-loading" style={{ minHeight: 200 }}><div className="spinner" /></div>
        ) : commissions.length === 0 ? (
          <div className="empty-state">
            <PenSquare size={36} strokeWidth={1} />
            <p>No commission requests yet.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Client</th>
                <th>Type</th>
                <th>Budget</th>
                <th>Deadline</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {commissions.map((c) => (
                <CommissionRow key={c._id} commission={c} onUpdate={handleUpdate} />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
