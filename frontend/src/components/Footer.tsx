"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { apiFetch } from "@/lib/api";
import { useStore } from "@/lib/store-context";

export function Footer() {
  const { pushToast } = useStore();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      await apiFetch("/catalog/newsletter", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setEmail("");
      pushToast("success", "Subscribed to Nowear dispatches.");
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Could not subscribe");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="border-t border-[#DFD6C7] bg-[#111111] text-[#F7F4EE]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Wordmark & Social */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-block">
              <img
                src="/images/nowear-logo-light.webp"
                alt={BRAND_CONFIG.name}
                className="h-14 w-auto object-contain sm:h-16"
              />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A69A88]">
              {BRAND_CONFIG.description}
            </p>
            <div className="mt-6 flex items-center gap-6 text-[11px] font-medium tracking-[0.18em] text-[#D5C4A5] uppercase">
              <a
                href={BRAND_CONFIG.social.instagram}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-white"
              >
                Instagram
              </a>
              <a
                href={BRAND_CONFIG.social.x}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-white"
              >
                X / Twitter
              </a>
            </div>
          </div>

          {/* Multi-Column Links: Shop, Customer Service, About & Legal */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-4">
            <div>
              <h3 className="font-sans-ui text-[10px] font-semibold tracking-[0.2em] text-[#D5C4A5] uppercase">
                Shop
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#E2DBD0]">
                <li>
                  <Link href="/collections/western-wear" className="hover:text-white">
                    Western Wear
                  </Link>
                </li>
                <li>
                  <Link href="/collections/outerwear" className="hover:text-white">
                    Modern Outerwear
                  </Link>
                </li>
                <li>
                  <Link href="/collections/oversized-t-shirts" className="hover:text-white">
                    Oversized Tees
                  </Link>
                </li>
                <li>
                  <Link href="/collections/hoodies" className="hover:text-white">
                    Hoodies
                  </Link>
                </li>
                <li>
                  <Link href="/collections/modern-bags" className="hover:text-white">
                    Modern Bags
                  </Link>
                </li>
                <li>
                  <Link href="/collections/footwear" className="hover:text-white">
                    Modern Shoes
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans-ui text-[10px] font-semibold tracking-[0.2em] text-[#D5C4A5] uppercase">
                Customer Service
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#E2DBD0]">
                <li>
                  <Link href="/track" className="hover:text-white">
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link href="/account" className="hover:text-white">
                    Client Account
                  </Link>
                </li>
                <li>
                  <Link href="/policies#shipping" className="hover:text-white">
                    Shipping
                  </Link>
                </li>
                <li>
                  <Link href="/policies#returns" className="hover:text-white">
                    Returns
                  </Link>
                </li>
                <li>
                  <Link href="/policies#contact" className="hover:text-white">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans-ui text-[10px] font-semibold tracking-[0.2em] text-[#D5C4A5] uppercase">
                The House
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#E2DBD0]">
                <li>
                  <Link href="/world" className="hover:text-white">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/journal" className="hover:text-white">
                    Journal
                  </Link>
                </li>
                <li>
                  <Link href="/policies#privacy" className="hover:text-white">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/policies#terms" className="hover:text-white">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <h3 className="font-sans-ui text-[10px] font-semibold tracking-[0.2em] text-[#D5C4A5] uppercase">
              Newsletter
            </h3>
            <p className="mt-3 text-sm text-[#A69A88]">
              Receive private invitations to new capsules and seasonal editions.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <input
                type="email"
                required
                aria-label="Footer newsletter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.in"
                className="w-full border border-[#302E2B] bg-[#1F1E1D] px-3.5 py-2.5 text-sm text-[#F5F1E9] placeholder-[#A69A88] focus:border-[#D5C4A5] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex shrink-0 items-center gap-1.5 bg-[#D5C4A5] px-4 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#171717] uppercase transition-colors hover:bg-[#E5D7BF] disabled:opacity-50"
              >
                {submitting ? "..." : "Join"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#2A2826] pt-8 text-xs text-[#A69A88] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {BRAND_CONFIG.name}. All rights reserved.</p>
          <p>{BRAND_CONFIG.city} • Sample catalog &amp; sample reviews are labeled as demo content.</p>
        </div>
      </div>
    </footer>
  );
}
