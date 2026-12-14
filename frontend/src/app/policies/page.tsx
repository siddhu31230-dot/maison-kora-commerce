import React from "react";
import { BRAND_CONFIG } from "@/config/brand";

export default function PoliciesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="border-b border-[#D9D2C7] pb-6">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9B8B72] uppercase">
          Client Care & Policies
        </p>
        <h1 className="font-editorial mt-1 text-4xl font-normal sm:text-5xl">House Policies</h1>
      </div>

      <div className="mt-10 space-y-12 text-sm leading-relaxed text-[#5A554E]">
        <section id="shipping" className="scroll-mt-28 space-y-2 border-b border-[#D9D2C7] pb-8">
          <h2 className="font-editorial text-2xl font-normal text-[#171717]">Shipping Policy</h2>
          <p>
            Every garment is printed and prepared to order after payment verification. Dispatch
            typically occurs within 48 business hours, with pan-India delivery in 4–7 business days.
            Orders above ₹1,499 qualify for complimentary shipping; orders under ₹1,499 carry a flat
            ₹99 shipping fee.
          </p>
        </section>

        <section id="returns" className="scroll-mt-28 space-y-2 border-b border-[#D9D2C7] pb-8">
          <h2 className="font-editorial text-2xl font-normal text-[#171717]">
            Returns &amp; Refunds
          </h2>
          <p>
            We offer 7-day size replacements or full refunds for damaged or misprinted items. Submit
            a request directly from your Client Account under Order History, and our team will
            review and process eligible refunds back to your original Razorpay payment method.
          </p>
        </section>

        <section id="privacy" className="scroll-mt-28 space-y-2 border-b border-[#D9D2C7] pb-8">
          <h2 className="font-editorial text-2xl font-normal text-[#171717]">Privacy Policy</h2>
          <p>
            Customer contact details, shipping addresses, and order records are used solely for
            checkout, order fulfilment, and delivery updates. Payment card and UPI details are
            handled securely by Razorpay and are never stored on our servers.
          </p>
        </section>

        <section id="terms" className="scroll-mt-28 space-y-2 border-b border-[#D9D2C7] pb-8">
          <h2 className="font-editorial text-2xl font-normal text-[#171717]">
            Terms &amp; Conditions
          </h2>
          <p>
            All prices are listed in Indian Rupees (INR) inclusive of applicable GST. Orders enter
            production once backend payment verification succeeds.
          </p>
        </section>

        <section id="contact" className="scroll-mt-28 space-y-2">
          <h2 className="font-editorial text-2xl font-normal text-[#171717]">Contact</h2>
          <p>
            Studio Support: <span className="font-medium text-[#171717]">{BRAND_CONFIG.supportEmail}</span> •{" "}
            {BRAND_CONFIG.supportPhone} • {BRAND_CONFIG.city}
          </p>
        </section>
      </div>
    </div>
  );
}
