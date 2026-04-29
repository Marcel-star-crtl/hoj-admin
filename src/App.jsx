import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

import Login       from "./pages/Login";
import Dashboard   from "./pages/Dashboard";
import Orders      from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import Products    from "./pages/Products";
import Customers   from "./pages/Customers";
import Commissions from "./pages/Commissions";
import Messages    from "./pages/Messages";

import "./index.css";
import "./pages/Orders.css";
import "./pages/Products.css";
import "./pages/ProductModal.css";
import "./pages/Commissions.css";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<Login />} />

            {/* Protected admin routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index          element={<Dashboard />} />
              <Route path="orders"          element={<Orders />} />
              <Route path="orders/:id"      element={<OrderDetail />} />
              <Route path="products"        element={<Products />} />
              <Route path="customers"       element={<Customers />} />
              <Route path="commissions"     element={<Commissions />} />
              <Route path="messages"        element={<Messages />} />
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
