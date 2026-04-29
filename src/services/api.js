const BASE = process.env.REACT_APP_API_URL || "http://localhost:4000";

export const getToken  = () => localStorage.getItem("hoj_admin_token");
export const setToken  = (t) => localStorage.setItem("hoj_admin_token", t);
export const clearToken= () => localStorage.removeItem("hoj_admin_token");

const req = async (method, path, body, isForm = false) => {
  const headers = {};
  if (!isForm) headers["Content-Type"] = "application/json";
  const t = getToken();
  if (t) headers["Authorization"] = `Bearer ${t}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });
  const data = await res.json();
  if (!data.success && res.status >= 400) throw new Error(data.error || `Error ${res.status}`);
  return data;
};

const get   = (p)       => req("GET",    p);
const post  = (p, b)    => req("POST",   p, b);
const patch = (p, b)    => req("PATCH",  p, b);
const del   = (p)       => req("DELETE", p);
const postF = (p, b)    => req("POST",   p, b, true);

// ── Auth ──────────────────────────────────────────────────────────────────
export const AuthAPI = {
  login: async ({ email, password }) => {
    const res = await post("/api/auth/login", { email, password });
    if (res.user?.role !== "admin") throw new Error("Access denied. Admins only.");
    if (res.token) setToken(res.token);
    return res;
  },
  logout: () => { clearToken(); return post("/api/auth/logout"); },
  getMe:  () => get("/api/auth/me"),
};

// ── Stats ─────────────────────────────────────────────────────────────────
export const AdminAPI = {
  getStats: () => get("/api/admin/stats"),
  getUsers: (p = {}) => get(`/api/admin/users?${new URLSearchParams(p)}`),
};

// ── Products ──────────────────────────────────────────────────────────────
export const ProductsAPI = {
  getAll: (p = {}) => {
    const q = new URLSearchParams(Object.fromEntries(Object.entries(p).filter(([,v])=>v!=null&&v!==""))).toString();
    return get(`/api/products${q?`?${q}`:""}`);
  },
  getById:  (id)       => get(`/api/products/${id}`),
  create:   (fd)       => postF("/api/products", fd),
  update:   (id, data) => patch(`/api/products/${id}`, data),
  remove:   (id)       => del(`/api/products/${id}`),
};

// ── Orders ────────────────────────────────────────────────────────────────
export const OrdersAPI = {
  getAll: (p = {}) => {
    const q = new URLSearchParams(Object.fromEntries(Object.entries(p).filter(([,v])=>v!=null&&v!==""))).toString();
    return get(`/api/orders${q?`?${q}`:""}`);
  },
  getById:      (id)       => get(`/api/orders/${id}`),
  updateStatus: (id, data) => patch(`/api/orders/${id}/status`, data),
};

// ── Commissions ───────────────────────────────────────────────────────────
export const CommissionsAPI = {
  getAll:  (p = {}) => get(`/api/commissions?${new URLSearchParams(p)}`),
  update:  (id, d)  => patch(`/api/commissions/${id}`, d),
};
