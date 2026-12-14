"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatINR } from "@/lib/format";
import { Order, OrderTracking } from "@/types";
import { TrackTimeline } from "@/components/TrackTimeline";

function TrackContent() {
  const searchParams = useSearchParams();
  const initialOrder = searchParams.get("orderNumber") || "";
  const initialContact = searchParams.get("contact") || "";

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [contact, setContact] = useState(initialContact);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ order: Order; tracking: OrderTracking } | null>(null);

  const performLookup = useCallback(async (num: string, ctc: string) => {
    if (!num.trim() || !ctc.trim()) return;
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{ order: Order; tracking: OrderTracking }>(
        `/orders/track?orderNumber=${encodeURIComponent(num.trim())}&contact=${encodeURIComponent(
          ctc.trim()
        )}`
      );
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not find order");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialOrder || !initialContact) return;
    let active = true;
    apiFetch<{ order: Order; tracking: OrderTracking }>(
      `/orders/track?orderNumber=${encodeURIComponent(
        initialOrder.trim()
      )}&contact=${encodeURIComponent(initialContact.trim())}`
    )
      .then((data) => {
        if (active) {
          setResult(data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setResult(null);
          setError(err instanceof Error ? err.message : "Could not find order");
        }
      });
    return () => {
      active = false;
    };
  }, [initialOrder, initialContact]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void performLookup(orderNumber, contact);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="border-b border-[#D9D2C7] pb-6">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9B8B72] uppercase">
          Live Fulfilment Status
        </p>
        <h1 className="font-editorial mt-1 text-4xl font-normal">Track Your Order</h1>
        <p className="mt-1 text-sm text-[#77716A]">
          Milestones update strictly from backend payment verification and POD provider scans.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid gap-3 border border-[#E5E2DC] bg-white p-6 sm:grid-cols-12"
      >
        <div className="sm:col-span-5">
          <label className="block text-xs font-medium text-[#5C5954]">Order Number</label>
          <input
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="KR-20261214-XXXXXX"
            className="font-mono-tech mt-1 w-full border border-[#E5E2DC] px-3 py-2.5 text-xs focus:border-[#111111] focus:outline-none"
          />
        </div>
        <div className="sm:col-span-5">
          <label className="block text-xs font-medium text-[#5C5954]">Email or Phone</label>
          <input
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="you@domain.in"
            className="mt-1 w-full border border-[#E5E2DC] px-3 py-2.5 text-xs focus:border-[#111111] focus:outline-none"
          />
        </div>
        <div className="flex items-end sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-1.5 bg-[#111111] px-4 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#2A2A2A]"
          >
            <Search className="h-3.5 w-3.5" />
            {loading ? "..." : "Track"}
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-6 border border-red-300 bg-red-50 p-4 text-xs text-red-900">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-8 space-y-6">
          <TrackTimeline tracking={result.tracking} />

          <div className="border border-[#E5E2DC] bg-white p-6">
            <h2 className="font-display text-base font-semibold">Items in This Order</h2>
            <ul className="mt-3 divide-y divide-[#E5E2DC] text-sm">
              {result.order.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-medium">{item.productName}</p>
                    <p className="text-xs text-[#5C5954]">
                      {item.colorName} • Size {item.size} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold">{formatINR(item.totalPricePaise)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm">Loading tracker...</div>}>
      <TrackContent />
    </Suspense>
  );
}
