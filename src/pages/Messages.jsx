import React from "react";
import { MessageSquare, Mail } from "lucide-react";

export default function Messages() {
  // Contact messages are currently emailed directly to the admin.
  // To store and display them here, add a Message model to the backend
  // and a GET /api/messages endpoint, then fetch them here.
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Messages</h1>
        <p className="page-subtitle">Contact form submissions</p>
      </div>

      <div className="card">
        <div className="empty-state" style={{ padding: "4rem 2rem" }}>
          <MessageSquare size={40} strokeWidth={1} />
          <p style={{ maxWidth: 340, textAlign: "center" }}>
            Contact messages are currently forwarded directly to your inbox.
          </p>
          <p style={{ fontSize: "0.78rem", color: "var(--muted-2)", maxWidth: 340, textAlign: "center" }}>
            To store and manage messages here, add a <code style={{ color: "var(--gold)", fontFamily: "var(--font-mono)" }}>Message</code> model
            to the backend and a <code style={{ color: "var(--gold)", fontFamily: "var(--font-mono)" }}>GET /api/messages</code> endpoint.
          </p>
          <a href={`mailto:${process.env.REACT_APP_ADMIN_EMAIL || "admin@houseofjoy.art"}`} className="btn btn-outline">
            <Mail size={14} /> Open Email Inbox
          </a>
        </div>
      </div>
    </div>
  );
}
