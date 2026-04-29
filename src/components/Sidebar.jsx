import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, ShoppingBag, Package, Users,
  MessageSquare, PenSquare, LogOut, ExternalLink
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./Sidebar.css";

const nav = [
  { to: "/",           icon: LayoutDashboard, label: "Dashboard" },
  { to: "/orders",     icon: ShoppingBag,     label: "Orders" },
  { to: "/products",   icon: Package,         label: "Products" },
  { to: "/customers",  icon: Users,           label: "Customers" },
  { to: "/commissions",icon: PenSquare,       label: "Commissions" },
  { to: "/messages",   icon: MessageSquare,   label: "Messages" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar__logo">
        <span className="sidebar__logo-mark">✦</span>
        <div>
          <div className="sidebar__logo-name">House of Joy</div>
          <div className="sidebar__logo-sub">Admin Panel</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar__nav">
        <p className="sidebar__section-label">Navigation</p>
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) => `sidebar__link ${isActive ? "active" : ""}`}
          >
            <Icon size={16} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Store link */}
      <a
        href={process.env.REACT_APP_STORE_URL || "http://localhost:3000"}
        target="_blank"
        rel="noreferrer"
        className="sidebar__store-link"
      >
        <ExternalLink size={13} />
        View Storefront
      </a>

      {/* User */}
      <div className="sidebar__user">
        <div className="sidebar__avatar">
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
        <div className="sidebar__user-info">
          <p className="sidebar__user-name">{user?.firstName} {user?.lastName}</p>
          <p className="sidebar__user-role">Administrator</p>
        </div>
        <button className="sidebar__logout" onClick={handleLogout} title="Logout">
          <LogOut size={15} />
        </button>
      </div>
    </aside>
  );
}
