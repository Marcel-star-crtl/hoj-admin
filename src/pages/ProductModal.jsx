import React, { useState, useRef } from "react";
import { X, Upload, Trash2, Star } from "lucide-react";
import { ProductsAPI } from "../services/api";
import { useToastCtx } from "../context/ToastContext";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "One Size"];

const empty = {
  title: "", category: "art", artist: "", description: "",
  price: "", originalPrice: "", stock: "1",
  medium: "", dimensions: "", edition: "",
  sizes: [], material: "",
  featured: false, tags: "",
};

export default function ProductModal({ product, onClose, onSaved }) {
  const toast   = useToastCtx();
  const fileRef = useRef();
  const isEdit  = !!product;

  const [form, setForm] = useState(() =>
    isEdit
      ? {
          ...empty,
          ...product,
          price: product.price ?? "",
          originalPrice: product.originalPrice ?? "",
          stock: product.stock ?? 1,
          tags: (product.tags || []).join(", "),
          sizes: product.sizes || [],
        }
      : { ...empty }
  );
  const [imageFiles, setImageFiles]     = useState([]);
  const [imagePreviews, setImagePreviews] = useState(isEdit ? product.images || [] : []);
  const [removedImages, setRemovedImages] = useState([]);
  const [saving, setSaving]             = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleFiles = (e) => {
    const files = Array.from(e.target.files);
    setImageFiles((prev) => [...prev, ...files]);
    files.forEach((f) => {
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreviews((prev) => [...prev, ev.target.result]);
      reader.readAsDataURL(f);
    });
  };

  const removePreview = (idx) => {
    const url = imagePreviews[idx];
    // If it's an existing URL (not a data: blob), mark for removal
    if (!url.startsWith("data:")) setRemovedImages((r) => [...r, url]);
    setImagePreviews((p) => p.filter((_, i) => i !== idx));
    // Also remove from fileFiles if it was newly added
    const newFileIdx = imagePreviews.slice(0, idx).filter((u) => u.startsWith("data:")).length;
    if (url.startsWith("data:")) {
      setImageFiles((f) => f.filter((_, i) => i !== newFileIdx));
    }
  };

  const toggleSize = (s) => {
    set("sizes", form.sizes.includes(s) ? form.sizes.filter((x) => x !== s) : [...form.sizes, s]);
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) return toast.error("Title is required.");
    if (!form.price)        return toast.error("Price is required.");
    if (imagePreviews.length === 0 && imageFiles.length === 0)
      return toast.error("At least one image is required.");

    setSaving(true);
    try {
      if (isEdit) {
        // For edit, send JSON with existing image URLs (minus removed ones)
        const existingImages = imagePreviews.filter((u) => !u.startsWith("data:") && !removedImages.includes(u));
        await ProductsAPI.update(product._id, {
          ...form,
          price: parseFloat(form.price),
          originalPrice: form.originalPrice ? parseFloat(form.originalPrice) : null,
          stock: parseInt(form.stock),
          tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
          images: existingImages,
        });
        // If new files, upload separately (in a real app, use a dedicated endpoint or patch)
        // For now, images from URL strings are sent directly
      } else {
        const fd = new FormData();
        Object.entries({
          title: form.title, category: form.category, artist: form.artist,
          description: form.description, price: form.price,
          originalPrice: form.originalPrice || "",
          stock: form.stock, medium: form.medium, dimensions: form.dimensions,
          edition: form.edition, material: form.material,
          featured: form.featured,
        }).forEach(([k, v]) => fd.append(k, v));
        form.sizes.forEach((s) => fd.append("sizes[]", s));
        form.tags.split(",").map((t) => t.trim()).filter(Boolean).forEach((t) => fd.append("tags[]", t));
        imageFiles.forEach((f) => fd.append("images", f));
        await ProductsAPI.create(fd);
      }

      toast.success(isEdit ? "Product updated!" : "Product created!");
      onSaved();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 680 }}>
        <div className="modal-header">
          <h2 className="modal-title">{isEdit ? "Edit Product" : "Add New Product"}</h2>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose}><X size={16} /></button>
        </div>

        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: 0 }}>

          {/* Images */}
          <div style={{ marginBottom: "1.25rem" }}>
            <p className="form-label" style={{ marginBottom: "0.5rem" }}>Product Images</p>
            <div className="image-upload-row">
              {imagePreviews.map((src, i) => (
                <div key={i} className="image-thumb">
                  <img src={src} alt={`preview ${i}`} />
                  {i === 0 && <span className="image-thumb__primary"><Star size={9} /></span>}
                  <button className="image-thumb__remove" onClick={() => removePreview(i)}><X size={10} /></button>
                </div>
              ))}
              <button className="image-upload-btn" onClick={() => fileRef.current.click()}>
                <Upload size={18} />
                <span>Upload</span>
              </button>
              <input ref={fileRef} type="file" accept="image/*" multiple style={{ display: "none" }} onChange={handleFiles} />
            </div>
            <p style={{ fontSize: "0.7rem", color: "var(--muted)", marginTop: "0.4rem" }}>First image is primary. Max 6 images.</p>
          </div>

          {/* Core fields */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-input" placeholder="Product title" value={form.title} onChange={(e) => set("title", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select className="form-select" value={form.category} onChange={(e) => set("category", e.target.value)}>
                <option value="art">Art Drawing</option>
                <option value="wears">African Wear</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Artist / Maker *</label>
            <input className="form-input" placeholder="e.g. Kwame Mensah" value={form.artist} onChange={(e) => set("artist", e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea className="form-input" rows={3} placeholder="Describe this piece…" value={form.description} onChange={(e) => set("description", e.target.value)} style={{ resize: "vertical" }} />
          </div>

          {/* Pricing & Stock */}
          <div className="form-row" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
            <div className="form-group">
              <label className="form-label">Price ($) *</label>
              <input className="form-input" type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={(e) => set("price", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Compare Price ($)</label>
              <input className="form-input" type="number" min="0" step="0.01" placeholder="0.00" value={form.originalPrice} onChange={(e) => set("originalPrice", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Stock</label>
              <input className="form-input" type="number" min="0" placeholder="1" value={form.stock} onChange={(e) => set("stock", e.target.value)} />
            </div>
          </div>

          {/* Art-specific */}
          {form.category === "art" && (
            <div className="form-row" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
              <div className="form-group">
                <label className="form-label">Medium</label>
                <input className="form-input" placeholder="e.g. Charcoal & Ink" value={form.medium} onChange={(e) => set("medium", e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Dimensions</label>
                <input className="form-input" placeholder="e.g. 60cm × 80cm" value={form.dimensions} onChange={(e) => set("dimensions", e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Edition</label>
                <input className="form-input" placeholder="e.g. Original" value={form.edition} onChange={(e) => set("edition", e.target.value)} />
              </div>
            </div>
          )}

          {/* Wear-specific */}
          {form.category === "wears" && (
            <>
              <div className="form-group">
                <label className="form-label">Material</label>
                <input className="form-input" placeholder="e.g. 100% Cotton" value={form.material} onChange={(e) => set("material", e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Available Sizes</label>
                <div className="sizes-picker">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`size-chip ${form.sizes.includes(s) ? "active" : ""}`}
                      onClick={() => toggleSize(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Tags & Featured */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Tags (comma-separated)</label>
              <input className="form-input" placeholder="charcoal, portrait, original" value={form.tags} onChange={(e) => set("tags", e.target.value)} />
            </div>
            <div className="form-group" style={{ justifyContent: "flex-end" }}>
              <label className="form-label">Options</label>
              <label className="toggle-label">
                <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} />
                <span className="toggle-track-sm"><span className="toggle-thumb-sm" /></span>
                <span style={{ fontSize: "0.82rem" }}>Mark as Featured</span>
              </label>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-gold" onClick={handleSubmit} disabled={saving}>
            {saving ? <span className="spinner" style={{ width: 14, height: 14 }} /> : isEdit ? "Save Changes" : "Create Product"}
          </button>
        </div>
      </div>
    </div>
  );
}
