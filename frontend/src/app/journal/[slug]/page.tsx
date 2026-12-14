import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { JOURNAL_ENTRIES } from "@/data/journal";

export function generateStaticParams() {
  return JOURNAL_ENTRIES.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = JOURNAL_ENTRIES.find((item) => item.slug === slug);
  if (!entry) return { title: "Story Not Found" };
  return {
    title: `${entry.title} | Studio Journal`,
    description: entry.excerpt,
    openGraph: {
      title: `${entry.title} | ${BRAND_CONFIG.name}`,
      description: entry.excerpt,
      images: [{ url: entry.coverImage }],
    },
  };
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = JOURNAL_ENTRIES.find((item) => item.slug === slug);
  if (!entry) {
    notFound();
  }

  const related = JOURNAL_ENTRIES.filter((item) => item.slug !== entry.slug).slice(0, 2);

  return (
    <article className="bg-[#F7F4EE] text-[#111111]">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <Link
          href="/journal"
          className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-[#A69A89] uppercase transition-colors hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Journal
        </Link>

        <header className="mt-6 border-b border-[#DFD6C7] pb-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[#541C27] uppercase">
              {entry.number} · {entry.category}
            </span>
            <span className="text-[#DFD6C7]">|</span>
            <span className="text-xs text-[#A69A89]">{entry.date}</span>
            {entry.isEditorialSample && (
              <span className="border border-[#DFD6C7] bg-white px-2.5 py-0.5 text-[10px] tracking-[0.14em] text-[#77716A] uppercase">
                Editorial Sample
              </span>
            )}
          </div>
          <h1 className="font-campaign mt-4 text-4xl leading-[1.04] font-normal text-[#111111] sm:text-5xl">
            {entry.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#242424]/80 sm:text-lg">
            {entry.excerpt}
          </p>
        </header>

        <div className="mt-8 aspect-[16/9] overflow-hidden border border-[#DFD6C7] bg-[#FFFFFF]">
          <img
            src={entry.coverImage}
            alt={entry.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="mt-10 space-y-6 text-base leading-relaxed text-[#242424]">
          {entry.paragraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-y border-[#DFD6C7] py-6">
          <p className="text-xs tracking-[0.16em] text-[#A69A89] uppercase">
            Shop pieces featured in this note
          </p>
          <Link
            href={`/collections/${entry.collectionSlug}`}
            className="inline-flex items-center gap-2 bg-[#111111] px-6 py-3 text-[11px] font-semibold tracking-[0.18em] text-[#F7F4EE] uppercase transition-colors hover:bg-[#541C27]"
          >
            {entry.collectionLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Related Stories */}
        <section className="mt-14">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#A69A89] uppercase">
            More from Studio Journal
          </p>
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/journal/${item.slug}`}
                className="group block border border-[#DFD6C7] bg-white p-4 transition-colors hover:border-[#111111]"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#F7F4EE]">
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="font-mono-tech mt-3 text-[10px] tracking-[0.14em] text-[#A69A89] uppercase">
                  {item.number} · {item.date}
                </p>
                <h2 className="font-campaign mt-1 text-xl font-normal text-[#111111]">
                  {item.title}
                </h2>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}
