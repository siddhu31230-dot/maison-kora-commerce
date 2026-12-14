"use client";

import React from "react";
import { Ruler, X } from "lucide-react";

export function SizeGuideModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto border border-[#D9D2C7] bg-[#F5F2EC] p-5 shadow-xl sm:p-6">
        <div className="flex items-center justify-between border-b border-[#D9D2C7] pb-4">
          <div className="flex items-center gap-2">
            <Ruler className="h-4 w-4 text-[#9B8B72]" />
            <h3 id="size-guide-title" className="font-editorial text-xl font-normal tracking-wide">
              Studio Size Guide (Inches)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="rounded p-1 hover:bg-[#EAE5DC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-xs">
          <div>
            <p className="mb-2 font-semibold uppercase tracking-wider text-[#5C5954]">
              Oversized Drop-Shoulder Tees (240 GSM)
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[340px] border-collapse border border-[#E5E2DC] text-left">
              <thead className="bg-[#F4F2ED]">
                <tr>
                  <th className="border border-[#E5E2DC] px-3 py-2">Size</th>
                  <th className="border border-[#E5E2DC] px-3 py-2">Chest</th>
                  <th className="border border-[#E5E2DC] px-3 py-2">Length</th>
                  <th className="border border-[#E5E2DC] px-3 py-2">Shoulder</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["S", "42", "27.5", "20.5"],
                  ["M", "44", "28.5", "21.5"],
                  ["L", "46", "29.5", "22.5"],
                  ["XL", "48", "30.5", "23.5"],
                  ["XXL", "50", "31.5", "24.5"],
                ].map(([s, c, l, sh]) => (
                  <tr key={s}>
                    <td className="border border-[#E5E2DC] px-3 py-2 font-semibold">{s}</td>
                    <td className="border border-[#E5E2DC] px-3 py-2">{c} in</td>
                    <td className="border border-[#E5E2DC] px-3 py-2">{l} in</td>
                    <td className="border border-[#E5E2DC] px-3 py-2">{sh} in</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>

          <div>
            <p className="mb-2 font-semibold uppercase tracking-wider text-[#5C5954]">
              Tailored Blazers, Western Overshirts &amp; Hoodies
            </p>
            <p className="text-[#5C5954]">
              Choose your true size for a contemporary structured drape across chest and shoulder.
              Size up once for an extra-relaxed streetwear profile. Tolerance ±0.5 inch.
            </p>
          </div>

          <div>
            <p className="mb-2 font-semibold uppercase tracking-wider text-[#5C5954]">
              Modern Footwear (Sneakers &amp; Chelsea Boots)
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[320px] border-collapse border border-[#E5E2DC] text-left">
                <thead className="bg-[#F4F2ED]">
                  <tr>
                    <th className="border border-[#E5E2DC] px-3 py-2">UK Size</th>
                    <th className="border border-[#E5E2DC] px-3 py-2">EU Equivalent</th>
                    <th className="border border-[#E5E2DC] px-3 py-2">Foot Length</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["UK 7", "41", "26.0 cm"],
                    ["UK 8", "42", "26.8 cm"],
                    ["UK 9", "43", "27.6 cm"],
                    ["UK 10", "44", "28.4 cm"],
                    ["UK 11", "45", "29.2 cm"],
                  ].map(([uk, eu, cm]) => (
                    <tr key={uk}>
                      <td className="border border-[#E5E2DC] px-3 py-2 font-semibold">{uk}</td>
                      <td className="border border-[#E5E2DC] px-3 py-2">{eu}</td>
                      <td className="border border-[#E5E2DC] px-3 py-2">{cm}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
