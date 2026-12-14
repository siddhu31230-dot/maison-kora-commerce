"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Circle, ExternalLink, Package } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import { OrderTracking } from "@/types";

export function TrackTimeline({ tracking }: { tracking: OrderTracking }) {
  return (
    <div className="space-y-6">
      {tracking.isSimulatedFulfilment && (
        <div className="flex items-start gap-3 border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold uppercase tracking-wider">
              Development Mock POD Provider Active ({tracking.provider})
            </p>
            <p className="mt-1 text-amber-900">
              This order was processed through the local development POD adapter, not live Qikink
              manufacturing. All milestones shown below reflect actual backend-confirmed state.
            </p>
          </div>
        </div>
      )}

      {tracking.fulfilmentError && (
        <div className="flex items-start gap-3 border border-red-300 bg-red-50 p-4 text-xs text-red-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
          <div>
            <p className="font-semibold uppercase tracking-wider">Fulfilment Attention Required</p>
            <p className="mt-1">{tracking.fulfilmentError}</p>
          </div>
        </div>
      )}

      <div className="border border-[#E5E2DC] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DC] pb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#5C5954] uppercase">
              Order Number
            </p>
            <p className="font-mono-tech mt-0.5 text-base font-semibold">{tracking.orderNumber}</p>
          </div>
          {tracking.externalOrderId && (
            <div className="text-right">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#5C5954] uppercase">
                POD Reference
              </p>
              <p className="font-mono-tech mt-0.5 text-xs text-[#111111]">
                {tracking.externalOrderId}
              </p>
            </div>
          )}
        </div>

        <ol className="mt-6 space-y-5">
          {tracking.milestones.map((m) => (
            <li key={m.key} className="flex items-start gap-3.5">
              {m.completed ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#111111]" />
              ) : (
                <Circle className="mt-0.5 h-5 w-5 shrink-0 text-[#D4CFC7]" />
              )}
              <div className="flex flex-1 flex-wrap items-baseline justify-between gap-2">
                <span
                  className={`text-sm font-medium ${
                    m.completed ? "text-[#111111]" : "text-[#8C877E]"
                  }`}
                >
                  {m.label}
                </span>
                <span className="font-mono-tech text-xs text-[#5C5954]">
                  {m.completed ? formatDateTime(m.timestamp) : "Awaiting confirmation"}
                </span>
              </div>
            </li>
          ))}
        </ol>

        {tracking.shipment && (
          <div className="mt-6 border-t border-[#E5E2DC] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-[#9C4A2B]" />
                <span className="text-sm font-semibold">
                  {tracking.shipment.carrier} •{" "}
                  <span className="font-mono-tech">{tracking.shipment.trackingNumber}</span>
                </span>
              </div>
              {tracking.shipment.trackingUrl && (
                <a
                  href={tracking.shipment.trackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#9C4A2B] hover:underline"
                >
                  Carrier Link
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
            {tracking.shipment.events && tracking.shipment.events.length > 0 && (
              <div className="mt-3 space-y-2 border-l border-[#E5E2DC] pl-4">
                {tracking.shipment.events.map((ev, idx) => (
                  <div key={idx} className="text-xs">
                    <p className="font-medium text-[#111111]">
                      {ev.status} — {ev.location}
                    </p>
                    <p className="text-[#5C5954]">{ev.note}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
