"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export function DesktopCursor() {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [hoverInteractive, setHoverInteractive] = useState(false);

  useEffect(() => {
    if (reduced || typeof window === "undefined") return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const enableTimer = setTimeout(() => setEnabled(true), 0);

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(target?.closest("a, button, input, select, [role='button']"));
      setHoverInteractive(isInteractive);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      clearTimeout(enableTimer);
      window.removeEventListener("mousemove", onMove);
    };
  }, [reduced]);

  if (!enabled || reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      animate={{
        x: pos.x - (hoverInteractive ? 18 : 10),
        y: pos.y - (hoverInteractive ? 18 : 10),
        width: hoverInteractive ? 36 : 20,
        height: hoverInteractive ? 36 : 20,
        opacity: pos.x < 0 ? 0 : 0.75,
      }}
      transition={{ type: "spring", stiffness: 520, damping: 34, mass: 0.35 }}
      className="pointer-events-none fixed top-0 left-0 z-[90] hidden rounded-full border border-[#82786B] mix-blend-difference lg:block"
    />
  );
}
