"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Lock, ShieldCheck, Truck } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { apiFetch } from "@/lib/api";
import { formatINR } from "@/lib/format";
import { useStore } from "@/lib/store-context";
import { Address, Order } from "@/types";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const buyNowVariantId = searchParams.get("buyNow");
  const buyNowQty = Number(searchParams.get("qty") || "1");

  const { user, cart, refreshCart, pushToast } = useStore();
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [idempotencyKey] = useState(
    () => `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  );

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "RAZORPAY_UPI" | "RAZORPAY_CARD" | "RAZORPAY_NETBANKING"
  >("RAZORPAY_UPI");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [devSession, setDevSession] = useState<{
    gatewayOrderId: string;
    orderNumber: string;
    amountPaise: number;
  } | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    apiFetch<{ addresses: Address[] }>("/auth/addresses")
      .then((res) => {
        if (!active) return;
        setSavedAddresses(res.addresses);
        const def = res.addresses.find((a) => a.isDefault) || res.addresses[0];
        if (def) {
          setFullName(def.fullName);
          setEmail((v) => v || user.email);
          setPhone(def.phone);
          setLine1(def.line1);
          setLine2(def.line2 || "");
          setCity(def.city);
          setStateName(def.state);
          setPincode(def.pincode);
        } else {
          setFullName((v) => v || user.name);
          setEmail((v) => v || user.email);
          setPhone((v) => v || user.phone || "");
        }
      })
      .catch(() => {
        if (!active) return;
        setFullName((v) => v || user.name);
        setEmail((v) => v || user.email);
        setPhone((v) => v || user.phone || "");
      });
    return () => {
      active = false;
    };
  }, [user]);

  const effectiveCouponCode = couponCode || cart?.couponCode || "";

  const itemsCount = useMemo(() => {
    if (buyNowVariantId) return buyNowQty;
    return cart?.summary.itemCount ?? 0;
  }, [buyNowVariantId, buyNowQty, cart?.summary.itemCount]);

  function selectAddress(addr: Address) {
    setFullName(addr.fullName);
    setPhone(addr.phone);
    setLine1(addr.line1);
    setLine2(addr.line2 || "");
    setCity(addr.city);
    setStateName(addr.state);
    setPincode(addr.pincode);
  }

  async function loadRazorpayScript(): Promise<boolean> {
    if (window.Razorpay) return true;
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    if (fullName.trim().length < 2) {
      setFormError("Please enter your full name for delivery.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError("Please enter a valid email address for order confirmation.");
      return;
    }
    if (!/^[6-9][0-9]{9}$/.test(phone.trim())) {
      setFormError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (line1.trim().length < 5 || city.trim().length < 2 || stateName.trim().length < 2) {
      setFormError("Please complete your street address, city, and state.");
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      setFormError("Please enter a valid 6-digit Indian pincode.");
      return;
    }
    setSubmitting(true);

    try {
      const res = await apiFetch<{
        order: Order;
        paymentSession: {
          provider: string;
          mode: "razorpay" | "dev_test_gateway";
          gatewayOrderId: string;
          amountPaise: number;
          keyId: string | null;
        };
      }>("/checkout", {
        method: "POST",
        body: JSON.stringify({
          idempotencyKey,
          paymentMethod,
          couponCode: effectiveCouponCode.trim() || null,
          shippingAddress: {
            fullName,
            phone,
            email,
            line1,
            line2: line2 || undefined,
            city,
            state: stateName,
            pincode,
            country: "India",
          },
          ...(buyNowVariantId
            ? { directItem: { variantId: buyNowVariantId, quantity: buyNowQty } }
            : {}),
        }),
      });

      if (res.paymentSession.mode === "razorpay" && res.paymentSession.keyId) {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          throw new Error("Unable to load Razorpay Checkout SDK");
        }
        const rzp = new window.Razorpay({
          key: res.paymentSession.keyId,
          amount: res.paymentSession.amountPaise,
          currency: "INR",
          name: BRAND_CONFIG.name,
          description: `Order ${res.order.orderNumber}`,
          order_id: res.paymentSession.gatewayOrderId,
          prefill: { name: fullName, email, contact: phone },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const verified = await apiFetch<{ order: Order }>("/checkout/verify-payment", {
              method: "POST",
              body: JSON.stringify({
                gatewayOrderId: response.razorpay_order_id,
                gatewayPaymentId: response.razorpay_payment_id,
                gatewaySignature: response.razorpay_signature,
              }),
            });
            setConfirmedOrder(verified.order);
            await refreshCart();
            pushToast("success", "Payment verified and order confirmed");
          },
        });
        rzp.open();
      } else {
        // Explicit Development Test Gateway step (never pretends live Razorpay charge occurred)
        setDevSession({
          gatewayOrderId: res.paymentSession.gatewayOrderId,
          orderNumber: res.order.orderNumber,
          amountPaise: res.paymentSession.amountPaise,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Checkout failed";
      setFormError(msg);
      pushToast("error", msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDevPayment() {
    if (!devSession) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<{ order: Order }>("/checkout/dev-confirm", {
        method: "POST",
        body: JSON.stringify({ gatewayOrderId: devSession.gatewayOrderId }),
      });
      setConfirmedOrder(res.order);
      setDevSession(null);
      await refreshCart();
      pushToast("success", "Order confirmed & sent to POD fulfilment queue");
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Payment verification failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="border border-[#E5E2DC] bg-white p-8">
          <div className="flex items-center gap-3 text-emerald-700">
            <CheckCircle2 className="h-7 w-7" />
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] uppercase">Order Confirmed</p>
              <h1 className="font-display text-2xl font-semibold text-[#111111]">
                Thank you, {confirmedOrder.customerName}
              </h1>
            </div>
          </div>

          <div className="mt-6 grid gap-4 border-y border-[#E5E2DC] py-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-[#5C5954]">Order Number</p>
              <p className="font-mono-tech font-semibold">{confirmedOrder.orderNumber}</p>
            </div>
            <div>
              <p className="text-xs text-[#5C5954]">Total Paid</p>
              <p className="font-semibold">{formatINR(confirmedOrder.totalPaise)}</p>
            </div>
            <div>
              <p className="text-xs text-[#5C5954]">Order Status</p>
              <p className="font-mono-tech text-xs font-semibold text-[#9C4A2B]">
                {confirmedOrder.status}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5C5954]">POD Provider</p>
              <p className="font-mono-tech text-xs">
                {confirmedOrder.fulfilment?.provider || "queued"}{" "}
                {confirmedOrder.fulfilment?.isSimulated ? "(Simulated Dev)" : ""}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/track?orderNumber=${encodeURIComponent(
                confirmedOrder.orderNumber
              )}&contact=${encodeURIComponent(confirmedOrder.customerEmail)}`}
              className="inline-flex items-center gap-2 bg-[#111111] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#2A2A2A]"
            >
              <Truck className="h-4 w-4" />
              Track Order Live
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center border border-[#111111] px-6 py-3 text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#F4F2ED]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (itemsCount === 0 && !devSession) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold">Nothing to check out</h1>
        <p className="mt-2 text-sm text-[#5C5954]">
          Add an item to your bag or choose Buy Now from a product page.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block bg-[#111111] px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase"
        >
          Browse Catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#D9D2C7] pb-6">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9B8B72] uppercase">
          Client Checkout
        </p>
        <h1 className="font-editorial mt-1 text-4xl font-normal">Shipping &amp; Payment</h1>
      </div>

      {devSession ? (
        <div className="mx-auto mt-10 max-w-lg border border-amber-300 bg-amber-50 p-7">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <h2 className="font-display text-lg font-semibold text-amber-950">
                Development Test Payment Verification
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-amber-900">
                Live Razorpay credentials are not configured in this environment. Complete this
                verified HMAC test signature step to confirm order{" "}
                <span className="font-mono-tech font-semibold">{devSession.orderNumber}</span> for{" "}
                <span className="font-semibold">{formatINR(devSession.amountPaise)}</span> and
                dispatch it to the POD fulfilment queue.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleConfirmDevPayment()}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-[#111111] px-6 py-3.5 text-xs font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#2A2A2A] disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4" />
            {submitting ? "Verifying & Submitting to POD..." : "Verify Test Payment & Confirm Order"}
          </button>
        </div>
      ) : (
        <form onSubmit={handleCheckoutSubmit} noValidate className="mt-8 grid gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            {savedAddresses.length > 0 && (
              <div className="border border-[#E5E2DC] bg-white p-5">
                <p className="text-xs font-semibold tracking-wider uppercase text-[#5C5954]">
                  Saved Addresses
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => selectAddress(addr)}
                      className="border border-[#E5E2DC] p-3 text-left text-xs hover:border-[#111111]"
                    >
                      <p className="font-semibold">{addr.fullName}</p>
                      <p className="text-[#5C5954]">
                        {addr.line1}, {addr.city} - {addr.pincode}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4 border border-[#DFD6C7] bg-white p-6">
              <div className="flex items-center justify-between border-b border-[#DFD6C7] pb-3">
                <h2 className="font-editorial text-2xl font-normal">01. Contact &amp; Delivery</h2>
                <span className="font-mono-tech text-[10px] tracking-widest text-[#A69A88] uppercase">
                  Pan-India
                </span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#5C5954]">Full Name</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full border border-[#E5E2DC] px-3 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C5954]">
                    10-Digit Mobile (India)
                  </label>
                  <input
                    required
                    pattern="[6-9][0-9]{9}"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9845012345"
                    className="mt-1 w-full border border-[#E5E2DC] px-3 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C5954]">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full border border-[#E5E2DC] px-3 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C5954]">
                  Address Line 1 (Flat / House / Street)
                </label>
                <input
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  className="mt-1 w-full border border-[#E5E2DC] px-3 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C5954]">
                  Apartment / Landmark (Optional)
                </label>
                <input
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  className="mt-1 w-full border border-[#E5E2DC] px-3 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#5C5954]">City</label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full border border-[#E5E2DC] px-3 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C5954]">State</label>
                  <input
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="mt-1 w-full border border-[#E5E2DC] px-3 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C5954]">6-Digit Pincode</label>
                  <input
                    required
                    pattern="[1-9][0-9]{5}"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="560038"
                    className="mt-1 w-full border border-[#E5E2DC] px-3 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 border border-[#DFD6C7] bg-white p-6">
              <div className="flex items-center justify-between border-b border-[#DFD6C7] pb-3">
                <h2 className="font-editorial text-2xl font-normal">02. Payment Method</h2>
                <span className="font-mono-tech text-[10px] tracking-widest text-[#A69A88] uppercase">
                  Razorpay Secured
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { id: "RAZORPAY_UPI", label: "UPI (GPay / PhonePe)" },
                  { id: "RAZORPAY_CARD", label: "Credit / Debit Card" },
                  { id: "RAZORPAY_NETBANKING", label: "Netbanking" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as typeof paymentMethod)}
                    className={`border p-3 text-left text-xs font-medium ${
                      paymentMethod === m.id
                        ? "border-[#111111] bg-[#111111] text-white"
                        : "border-[#E5E2DC] bg-[#FAF9F6] text-[#111111]"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="border border-[#E5E2DC] bg-white p-6">
              <h2 className="font-display text-lg font-semibold">Order Summary</h2>
              {buyNowVariantId ? (
                <p className="mt-2 text-xs text-[#5C5954]">
                  Express Buy Now ({buyNowQty} item{buyNowQty > 1 ? "s" : ""}) — exact INR total is
                  verified server-side.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-[#E5E2DC] text-xs">
                  {cart?.items.map((item) => (
                    <li key={item.id} className="flex justify-between py-2.5">
                      <span>
                        {item.product.name} ({item.size}, {item.colorName}) × {item.quantity}
                      </span>
                      <span className="font-semibold">{formatINR(item.lineTotalPaise)}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-4">
                <label className="block text-xs font-medium text-[#5C5954]">Coupon Code</label>
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="NOWEAR10"
                  className="mt-1 w-full border border-[#E5E2DC] px-3 py-2 text-xs uppercase focus:border-[#111111] focus:outline-none"
                />
              </div>

              {!buyNowVariantId && cart?.summary && (
                <div className="mt-5 space-y-2 border-t border-[#E5E2DC] pt-4 text-sm">
                  <div className="flex justify-between text-[#5C5954]">
                    <span>Subtotal</span>
                    <span>{formatINR(cart.summary.subtotalPaise)}</span>
                  </div>
                  {cart.summary.discountPaise > 0 && (
                    <div className="flex justify-between text-[#9C4A2B]">
                      <span>Discount</span>
                      <span>-{formatINR(cart.summary.discountPaise)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5C5954]">
                    <span>Shipping</span>
                    <span>
                      {cart.summary.shippingPaise === 0
                        ? "Free"
                        : formatINR(cart.summary.shippingPaise)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E5E2DC] pt-2 text-base font-semibold">
                    <span>Total</span>
                    <span>{formatINR(cart.summary.totalPaise)}</span>
                  </div>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="mt-4 border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-900"
                >
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#171717] px-6 py-4 text-[11px] font-semibold tracking-[0.18em] text-[#F5F2EC] uppercase hover:bg-[#2F2F2F] disabled:opacity-50"
              >
                <Lock className="h-3.5 w-3.5" />
                {submitting ? "Creating Secure Order..." : "Pay & Place Order"}
              </button>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
