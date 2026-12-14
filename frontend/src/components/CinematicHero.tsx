"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { LUXURY_EASE } from "./MotionPrimitives";

const CAMPAIGN_SLIDES = [
  {
    image: "/images/hero-luxury-campaign.png",
    alt: "MAISON KORA full-screen luxury streetwear campaign",
    caption: "Collection 01 • India",
  },
  {
    image: "/images/hero-editorial.png",
    alt: "MAISON KORA architectural essentials editorial",
    caption: "Modern Essentials • Studio Edit",
  },
];

const HEADLINE_WORDS = ["AN", "EXPRESSION", "OF", "YOU."];

export function CinematicHero() {
  const containerRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [slideIdx, setSlideIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);

  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % CAMPAIGN_SLIDES.length);
    }, 6500);
    return () => clearInterval(id);
  }, [reduced]);

  const currentSlide = CAMPAIGN_SLIDES[slideIdx];

  return (
    <section
      ref={containerRef}
      className="relative min-h-[85vh] w-full overflow-hidden bg-[#D5C4A5]/30 lg:min-h-[92vh]"
    >
      {/* Full-Screen Campaign Image with Clip-Path Reveal & Subtle Parallax */}
      <motion.div
        initial={reduced ? false : { clipPath: "inset(3% 3% 3% 3%)", scale: 1.05 }}
        animate={{ clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
        transition={{ duration: 1.1, ease: LUXURY_EASE }}
        style={reduced ? undefined : { y: bgY }}
        className="absolute inset-0 will-change-transform"
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={currentSlide.image}
            src={currentSlide.image}
            alt={currentSlide.alt}
            initial={reduced ? false : { opacity: 0.3, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.95, ease: LUXURY_EASE }}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </AnimatePresence>
      </motion.div>

      {/* Atmospheric Ivory Gradient Scrim */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#F5F1E9]/95 via-[#F5F1E9]/70 to-transparent sm:bg-gradient-to-r sm:from-[#F5F1E9]/85 sm:via-[#F5F1E9]/40 sm:to-transparent" />

      {/* Editorial Foreground */}
      <div className="relative z-10 mx-auto flex min-h-[85vh] max-w-7xl items-end px-4 pb-16 sm:items-center sm:px-6 sm:pb-0 lg:min-h-[92vh] lg:px-8">
        <div className="max-w-xl space-y-6">
          <motion.p
            key={currentSlide.caption}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: LUXURY_EASE }}
            className="text-[11px] font-medium tracking-[0.28em] text-[#77716A] uppercase"
          >
            {currentSlide.caption}
          </motion.p>

          <h1 className="font-editorial flex flex-wrap gap-x-4 text-5xl leading-[0.95] font-normal tracking-tight text-[#171717] sm:text-6xl lg:text-[4.75rem]">
            {HEADLINE_WORDS.map((word, idx) => (
              <span key={word} className="inline-block overflow-hidden">
                <motion.span
                  initial={reduced ? false : { y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.68,
                    delay: reduced ? 0 : 0.14 + idx * 0.09,
                    ease: LUXURY_EASE,
                  }}
                  className="inline-block"
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: reduced ? 0 : 0.5, ease: LUXURY_EASE }}
            className="max-w-md text-base leading-relaxed text-[#3F3C38] sm:text-lg"
          >
            Discover a world of considered design and contemporary essentials.
          </motion.p>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: reduced ? 0 : 0.64, ease: LUXURY_EASE }}
            className="pt-2"
          >
            <Link
              href="/shop"
              className="group inline-flex min-h-[48px] items-center gap-3 border border-[#171717] bg-[#171717] px-8 py-3.5 text-[11px] font-semibold tracking-[0.22em] text-[#F5F1E9] uppercase transition-all duration-300 hover:bg-transparent hover:text-[#171717]"
            >
              <span>Explore the Collection</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5" />
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Subtle Slide Controls */}
      <div className="absolute right-6 bottom-6 z-20 flex items-center gap-2.5">
        {CAMPAIGN_SLIDES.map((s, idx) => (
          <button
            key={s.image}
            type="button"
            aria-label={`Show campaign slide ${idx + 1}`}
            onClick={() => setSlideIdx(idx)}
            className={`h-[2px] transition-all duration-300 ${
              slideIdx === idx ? "w-9 bg-[#171717]" : "w-4 bg-[#171717]/30 hover:bg-[#171717]/60"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
