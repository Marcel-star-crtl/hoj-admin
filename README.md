# ✦ House of Joy — Admin Dashboard

A bold, dark admin panel for managing the House of Joy eCommerce platform.  
Built with **React 18**, **React Router v6**, and **Recharts**.

---

## 🚀 Quick Start

```bash
# From the hoj-admin directory
npm install
cp .env.example .env     # set REACT_APP_API_URL
npm start                # runs on :3001 (or :3000 if storefront isn't running)
```

> **Tip:** Run the storefront on port 3000 and the admin on port 3001.  
> Set `PORT=3001` in your terminal before `npm start`:
> ```bash
> PORT=3001 npm start
> ```

---

## 🔐 Login

Use the admin credentials created during backend seeding:

```
Email:    admin@houseofjoy.art
Password: Admin@HouseOfJoy2024!
```

---

## 📋 Pages

| Page | Route | Description |
|------|-------|-------------|
| **Dashboard** | `/` | Revenue chart, order stats, top products |
| **Orders** | `/orders` | Filterable order table with pagination |
| **Order Detail** | `/orders/:id` | Timeline, status updater, shipping tracker |
| **Products** | `/products` | Grid view with CRUD — create, edit, delete |
| **Customers** | `/customers` | User list with verification status |
| **Commissions** | `/commissions` | Expandable rows with status management |
| **Messages** | `/messages` | Contact message hub |

---

## 🎨 Design System

Same design language as the storefront — black `#07070c`, gold `#c9a84c`, DM Mono for numbers.  
Fonts: **Bebas Neue** (display) · **Cormorant Garamond** (serif) · **DM Sans** (body) · **DM Mono** (data)

---

## 🔌 Backend Requirements

The admin panel connects to the same backend as the storefront (`hoj-backend`).  
Ensure the backend is running and `REACT_APP_API_URL` points to it.

All admin API calls require a valid JWT with `role: "admin"`.

---

## 🚢 Deployment

Build for production:
```bash
npm run build
```

Serve the `build/` folder with Nginx or any static host.  
**Keep the admin panel on a separate subdomain** (e.g. `admin.houseofjoy.art`) with IP restrictions or basic auth for extra security.

---

Made with precision for **House of Joy** 🌍✦
