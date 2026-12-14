import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JOURNAL_ENTRIES } from "@/data/journal";

export default function JournalPage() {
  return (
    <div className="bg-[#F7F4EE] text-[#111111]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="border-b border-[#DFD6C7] pb-6">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-[#541C27] uppercase">
            Editorial Dispatches
          </p>
          <h1 className="font-campaign mt-1 text-4xl font-normal sm:text-5xl">Studio Journal</h1>
          <p className="mt-2 max-w-xl text-sm text-[#242424]/75">
            Styling notes, collection studies, and behind-the-scenes perspectives on made-to-order
            garments.
          </p>
        </div>

        <div className="mt-12 grid gap-10 md:grid-cols-2">
          {JOURNAL_ENTRIES.map((entry) => (
            <Link
              key={entry.slug}
              href={`/journal/${entry.slug}`}
              className="group block border border-[#DFD6C7] bg-white p-5 transition-colors hover:border-[#111111]"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#F7F4EE]">
                <img
                  src={entry.coverImage}
                  alt={entry.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-4 flex items-center justify-between gap-2">
                <p className="font-mono-tech text-[11px] tracking-[0.14em] text-[#A69A89] uppercase">
                  {entry.number} · {entry.category} · {entry.date}
                </p>
                {entry.isEditorialSample && (
                  <span className="border border-[#DFD6C7] px-2 py-0.5 text-[9px] tracking-[0.12em] text-[#77716A] uppercase">
                    Editorial Sample
                  </span>
                )}
              </div>
              <h2 className="font-campaign mt-2 text-2xl font-normal text-[#111111] sm:text-3xl">
                {entry.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#242424]/75">{entry.excerpt}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#111111] uppercase group-hover:text-[#541C27]">
                Read Dispatch
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-16 border-t border-[#DFD6C7] pt-10 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 bg-[#111111] px-7 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#F7F4EE] uppercase transition-colors hover:bg-[#541C27]"
          >
            Explore All Editions
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
