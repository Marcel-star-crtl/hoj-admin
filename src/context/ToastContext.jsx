import React, { createContext, useContext } from "react";
import { useToast } from "../hooks/useToast";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

const icons = { success: CheckCircle, error: AlertCircle, info: Info };
const colors = { success: "var(--green)", error: "var(--red)", info: "var(--gold)" };

export const ToastProvider = ({ children }) => {
  const toast = useToast();

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toast-container">
        {toast.toasts.map((t) => {
          const Icon = icons[t.type];
          return (
            <div key={t.key} className={`toast ${t.type}`}>
              <Icon size={15} color={colors[t.type]} />
              <span style={{ flex: 1 }}>{t.message}</span>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToastCtx = () => useContext(ToastContext);
