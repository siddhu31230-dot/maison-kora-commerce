"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useStore } from "@/lib/store-context";

export function HomeNewsletterBlock() {
  const { pushToast } = useStore();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await apiFetch("/catalog/newsletter", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setEmail("");
      setSubscribed(true);
      pushToast("success", "Subscribed to Maison Kora releases.");
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Subscription failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="border-t border-[#DFD6C7] bg-[#FFFFFF]">
      <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <p className="text-[11px] font-semibold tracking-[0.24em] text-[#A69A88] uppercase">
          Private Dispatch
        </p>
        <h2 className="font-editorial mt-3 text-4xl font-normal tracking-tight text-[#171717] sm:text-5xl">
          LET&apos;S STAY IN THE LOOP.
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#77716A]">
          Receive early invitations to seasonal collections and editorial releases.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
        >
          <input
            type="email"
            required
            aria-label="Email address for newsletter"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (subscribed) setSubscribed(false);
            }}
            placeholder="Enter your email address"
            className="min-h-[48px] w-full border border-[#DFD6C7] bg-[#F5F1E9] px-4 py-3 text-sm text-[#171717] placeholder-[#A69A88] focus:border-[#171717] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 bg-[#171717] px-7 py-3 text-[11px] font-semibold tracking-[0.18em] text-[#F5F1E9] uppercase transition-colors hover:bg-[#2F2F2F] disabled:opacity-50"
          >
            {loading ? "Joining..." : "Subscribe"}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        {subscribed && (
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#171717]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#A69A88]" />
            You are subscribed to Maison Kora dispatches.
          </p>
        )}
      </div>
    </section>
  );
}
