import React, { useEffect, useState, useCallback } from "react";
import { Plus, Search, Edit2, Trash2, Eye, Package, ChevronLeft, ChevronRight, ImageOff } from "lucide-react";
import { ProductsAPI } from "../services/api";
import { useToastCtx } from "../context/ToastContext";
import ProductModal from "./ProductModal";

const categoryBadge = (c) => (
  <span className={`badge ${c === "art" ? "badge-gold" : "badge-blue"}`}>{c}</span>
);

export default function Products() {
  const toast = useToastCtx();
  const [products, setProducts] = useState([]);
  const [meta, setMeta]         = useState({ total: 0, pages: 1, page: 1 });
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [filters, setFilters]   = useState({ category: "", page: 1, limit: 12 });
  const [modal, setModal]       = useState(null); // null | "create" | product obj
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      if (search) params.search = search;
      const res = await ProductsAPI.getAll(params);
      setProducts(res.data || []);
      setMeta(res.meta || { total: 0, pages: 1, page: 1 });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters, search]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.title}"? This cannot be undone.`)) return;
    setDeleting(product._id);
    try {
      await ProductsAPI.remove(product._id);
      toast.success("Product deleted.");
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setDeleting(null);
    }
  };

  const onSaved = () => { setModal(null); load(); };
  const setPage = (p) => setFilters((f) => ({ ...f, page: p }));

  return (
    <div>
      <div className="page-header products-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">{meta.total} products in catalogue</p>
        </div>
        <button className="btn btn-gold" onClick={() => setModal("create")}>
          <Plus size={15} /> Add Product
        </button>
      </div>

      {/* Toolbar */}
      <div className="orders-toolbar">
        <div className="search-box">
          <Search size={14} />
          <input
            placeholder="Search products…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setFilters((f) => ({ ...f, page: 1 })); }}
          />
        </div>
        <select
          className="form-select"
          style={{ width: "auto" }}
          value={filters.category}
          onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value, page: 1 }))}
        >
          <option value="">All Categories</option>
          <option value="art">Art Drawings</option>
          <option value="wears">African Wears</option>
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="page-loading"><div className="spinner" /></div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <Package size={40} strokeWidth={1} />
          <p>No products found.</p>
          <button className="btn btn-gold" onClick={() => setModal("create")}><Plus size={14} /> Add First Product</button>
        </div>
      ) : (
        <div className="products-grid">
          {products.map((p) => (
            <div key={p._id} className="product-admin-card">
              <div className="product-admin-card__img">
                {p.images?.[0]
                  ? <img src={p.images[0]} alt={p.title} />
                  : <div className="product-admin-card__no-img"><ImageOff size={24} /></div>
                }
                <div className="product-admin-card__badges">
                  {categoryBadge(p.category)}
                  {p.featured && <span className="badge badge-gold">Featured</span>}
                  {!p.inStock && <span className="badge badge-red">Out of Stock</span>}
                </div>
              </div>
              <div className="product-admin-card__body">
                <p className="product-admin-card__artist">{p.artist}</p>
                <p className="product-admin-card__title">{p.title}</p>
                <div className="product-admin-card__footer">
                  <span className="product-admin-card__price">${p.price.toFixed(2)}</span>
                  <span className="product-admin-card__stock">
                    {p.stock > 0 ? `${p.stock} in stock` : "Sold out"}
                  </span>
                </div>
              </div>
              <div className="product-admin-card__actions">
                <button
                  className="btn btn-ghost btn-icon btn-sm"
                  onClick={() => window.open(`${process.env.REACT_APP_STORE_URL || "http://localhost:3000"}/product/${p._id}`, "_blank")}
                  title="View on storefront"
                >
                  <Eye size={14} />
                </button>
                <button
                  className="btn btn-ghost btn-icon btn-sm"
                  onClick={() => setModal(p)}
                  title="Edit"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  className="btn btn-danger btn-icon btn-sm"
                  onClick={() => handleDelete(p)}
                  disabled={deleting === p._id}
                  title="Delete"
                >
                  {deleting === p._id
                    ? <span className="spinner" style={{ width: 12, height: 12 }} />
                    : <Trash2 size={14} />
                  }
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {meta.pages > 1 && (
        <div className="pagination">
          <button disabled={meta.page <= 1} onClick={() => setPage(meta.page - 1)}><ChevronLeft size={14} /></button>
          {Array.from({ length: meta.pages }, (_, i) => i + 1).map((p) => (
            <button key={p} className={p === meta.page ? "active" : ""} onClick={() => setPage(p)}>{p}</button>
          ))}
          <button disabled={meta.page >= meta.pages} onClick={() => setPage(meta.page + 1)}><ChevronRight size={14} /></button>
        </div>
      )}

      {/* Modal */}
      {modal !== null && (
        <ProductModal
          product={modal === "create" ? null : modal}
          onClose={() => setModal(null)}
          onSaved={onSaved}
        />
      )}
    </div>
  );
}
