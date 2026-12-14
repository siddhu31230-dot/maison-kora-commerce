"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useStore } from "@/lib/store-context";

export function ToastContainer() {
  const { toasts, dismissToast, isCartOpen } = useStore();
  if (toasts.length === 0 || isCartOpen) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-4 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 sm:left-6"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-center justify-between gap-3 border border-[#A69A88]/40 bg-[#171717] px-4 py-3 text-xs tracking-wide text-[#F5F1E9] shadow-xl"
        >
          <div className="flex items-center gap-2.5">
            {t.type === "success" && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D5C4A5]" />}
            {t.type === "error" && <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />}
            {t.type === "info" && <Info className="h-4 w-4 shrink-0 text-[#D5C4A5]" />}
            <span>{t.text}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="text-[#A69A88] hover:text-[#F5F1E9]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
