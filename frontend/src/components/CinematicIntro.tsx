"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BRAND_CONFIG } from "@/config/brand";
import { LUXURY_EASE } from "./MotionPrimitives";

const INTRO_SESSION_KEY = "nowear_intro_seen";

export function CinematicIntro() {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reduced) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    try {
      if (sessionStorage.getItem(INTRO_SESSION_KEY)) return;
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      return;
    }

    const startTimer = setTimeout(() => {
      setVisible(true);
      timer = setTimeout(() => setVisible(false), 1050);
    }, 0);

    return () => {
      clearTimeout(startTimer);
      if (timer) clearTimeout(timer);
    };
  }, [reduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-label="Brand introduction"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: LUXURY_EASE }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F5F1E9] px-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: LUXURY_EASE }}
          >
            <img
              src="/images/nowear-logo.webp"
              alt={BRAND_CONFIG.name}
              className="h-24 w-auto object-contain sm:h-32"
            />
          </motion.div>

          <div className="mt-6 h-[1px] w-44 overflow-hidden bg-[#D5C4A5]/50">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.85, ease: LUXURY_EASE }}
              className="h-full w-full origin-left bg-[#171717]"
            />
          </div>

          <button
            type="button"
            onClick={() => setVisible(false)}
            className="mt-8 text-[10px] font-medium tracking-[0.24em] text-[#A69A88] uppercase transition-colors hover:text-[#171717]"
          >
            Skip Intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
