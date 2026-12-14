"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { LUXURY_EASE } from "./MotionPrimitives";

const HEADLINE_WORDS = ["THE", "ART", "OF", "MOVING", "DIFFERENTLY."];

/**
 * Renders metallic champagne-gold serif typography physically recessed onto
 * a coach or locomotive hull inside the train's own coordinate system.
 */
function drawMetallicBrandLettering(
  ctx: CanvasRenderingContext2D,
  label: string,
  centerX: number,
  baselineY: number,
  font: string,
  letterSpacing: number,
  halfHeight: number,
) {
  ctx.save();
  ctx.font = font;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  const chars = Array.from(label);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((sum, w) => sum + w, 0) +
    Math.max(0, chars.length - 1) * letterSpacing;

  let cursorX = centerX - totalWidth * 0.5;

  const goldGrad = ctx.createLinearGradient(
    0,
    baselineY - halfHeight,
    0,
    baselineY + halfHeight,
  );
  goldGrad.addColorStop(0, "#FFF4CC");
  goldGrad.addColorStop(0.38, "#E5C878");
  goldGrad.addColorStop(0.68, "#B38A38");
  goldGrad.addColorStop(1, "#F5DDA0");

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    // Dark recessed shadow for physical lacquer depth
    ctx.fillStyle = "rgba(24, 5, 8, 0.85)";
    ctx.fillText(ch, cursorX, baselineY + 0.9);

    ctx.fillStyle = goldGrad;
    ctx.fillText(ch, cursorX, baselineY);
    cursorX += widths[i] + letterSpacing;
  }

  ctx.restore();
}

/**
 * Draws an architectural Rajasthani chhatri dome and sandstone fortress ridge.
 */
function drawRajasthaniPalaceRidge(
  ctx: CanvasRenderingContext2D,
  offsetX: number,
  horizonY: number,
  w: number,
  isMobile: boolean,
) {
  ctx.save();
  const fortX = w * 0.56 + offsetX * 0.22;
  const wallBaseY = horizonY - 20;
  const fortW = isMobile ? 210 : 350;
  const fortH = isMobile ? 54 : 88;

  const fortGrad = ctx.createLinearGradient(0, wallBaseY - fortH, 0, horizonY);
  fortGrad.addColorStop(0, "#5C3D31");
  fortGrad.addColorStop(0.55, "#422B23");
  fortGrad.addColorStop(1, "#2B1C17");
  ctx.fillStyle = fortGrad;

  ctx.fillRect(fortX, wallBaseY - fortH * 0.52, fortW, fortH * 0.72);
  ctx.fillRect(fortX - 24, wallBaseY - fortH * 0.62, 28, fortH * 0.82);
  ctx.fillRect(fortX + fortW - 6, wallBaseY - fortH * 0.65, 30, fortH * 0.85);

  const domes = [
    { cx: fortX + fortW * 0.18, r: isMobile ? 12 : 18, h: isMobile ? 24 : 36 },
    { cx: fortX + fortW * 0.5, r: isMobile ? 16 : 26, h: isMobile ? 32 : 50 },
    { cx: fortX + fortW * 0.82, r: isMobile ? 12 : 18, h: isMobile ? 24 : 36 },
  ];

  for (const d of domes) {
    const roofY = wallBaseY - fortH * 0.52;
    ctx.fillStyle = "#3A251E";
    ctx.fillRect(d.cx - d.r * 0.85, roofY - d.h * 0.5, d.r * 1.7, d.h * 0.5);
    ctx.fillStyle = "rgba(244, 200, 128, 0.45)";
    ctx.fillRect(d.cx - d.r * 0.45, roofY - d.h * 0.36, d.r * 0.9, d.h * 0.28);

    ctx.fillStyle = "#5B3B2E";
    ctx.beginPath();
    ctx.arc(d.cx, roofY - d.h * 0.5, d.r, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#D4AF37";
    ctx.fillRect(d.cx - 1, roofY - d.h * 0.5 - d.r - 7, 2, 7);
  }

  ctx.fillStyle = "rgba(246, 211, 140, 0.55)";
  for (let wx = fortX + 18; wx < fortX + fortW - 18; wx += isMobile ? 24 : 28) {
    ctx.fillRect(wx, wallBaseY - fortH * 0.34, 4, 7);
  }

  ctx.restore();
}

/**
 * Draws an iconic Maharajas' Express inspired Indian royal luxury train
 * with large metallic champagne-gold serif fashion house branding physically
 * applied to both the locomotive and every luxury passenger coach.
 */
function drawBrandedRoyalTrain(
  ctx: CanvasRenderingContext2D,
  trainRightX: number,
  railY: number,
  scale: number,
  isMobile: boolean,
  brandLabel: string,
  serifFontFamily: string,
) {
  ctx.save();
  ctx.translate(trainRightX, railY);
  ctx.scale(scale, scale);

  const coachCount = isMobile ? 3 : 5;
  const coachW = 236;
  const gap = 8;
  const bodyH = 52;
  const locoLen = 136;

  // Under-train shadow along sandstone deck
  const totalLen = locoLen + coachCount * (coachW + gap);
  ctx.fillStyle = "rgba(17, 12, 10, 0.66)";
  ctx.fillRect(-totalLen, -4, totalLen + 8, 5);

  // Warm twin golden headlamp beams sweeping ahead of locomotive
  const beamGrad = ctx.createLinearGradient(0, -22, 320, -10);
  beamGrad.addColorStop(0, "rgba(255, 236, 182, 0.48)");
  beamGrad.addColorStop(0.45, "rgba(229, 186, 105, 0.16)");
  beamGrad.addColorStop(1, "rgba(212, 175, 55, 0)");
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(2, -26);
  ctx.lineTo(320, -52);
  ctx.lineTo(320, 14);
  ctx.lineTo(2, -12);
  ctx.closePath();
  ctx.fill();

  const coachFont = `600 12.5px ${serifFontFamily}`;
  const locoFont = `600 9.5px ${serifFontFamily}`;

  // Royal Crimson & Champagne-Gold Luxury Passenger Coaches
  for (let i = 0; i < coachCount; i++) {
    const cx = -(locoLen + (i + 1) * (coachW + gap));

    // Heavy iron dual-axle bogies
    ctx.fillStyle = "#14100F";
    ctx.fillRect(cx + 18, -6, 36, 6);
    ctx.fillRect(cx + coachW - 54, -6, 36, 6);

    // Roof clerestory & brushed bronze cowling
    ctx.fillStyle = "#2E2420";
    ctx.fillRect(cx + 5, -bodyH - 9, coachW - 10, 5);

    // Deep royal burgundy and crimson exterior body
    const redGrad = ctx.createLinearGradient(cx, -bodyH - 5, cx, -5);
    redGrad.addColorStop(0, "#6E1826");
    redGrad.addColorStop(0.45, "#541C27");
    redGrad.addColorStop(1, "#3A1019");
    ctx.fillStyle = redGrad;
    ctx.fillRect(cx, -bodyH - 5, coachW, bodyH);

    // Royal ivory-cream window fascia
    ctx.fillStyle = "#EFE4CE";
    ctx.fillRect(cx + 4, -bodyH + 1, coachW - 8, 20);

    // Champagne-gold roof chamfer, waist rails, and lower trim
    ctx.fillStyle = "#DFBD69";
    ctx.fillRect(cx, -bodyH - 5, coachW, 2);
    ctx.fillRect(cx, -bodyH + 1, coachW, 1.3);
    ctx.fillRect(cx, -bodyH + 21, coachW, 1.8);
    ctx.fillStyle = "#B88F3A";
    ctx.fillRect(cx, -8.5, coachW, 1.6);

    // Ornate arched illuminated salon windows along the upper belt
    const winCount = 5;
    const winW = 28;
    const winGap = 13;
    const startX = cx + 22;
    for (let w = 0; w < winCount; w++) {
      const wx = startX + w * (winW + winGap);
      const wy = -bodyH + 4;
      const wh = 14;

      // Exterior metallic gold window frame
      ctx.fillStyle = "#B88E36";
      ctx.fillRect(wx - 1.5, wy - 1.5, winW + 3, wh + 3);

      // Warm illuminated interior saloon gradient
      const winGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      winGrad.addColorStop(0, "#FFF5D6");
      winGrad.addColorStop(0.62, "#F2C879");
      winGrad.addColorStop(1, "#A8742D");
      ctx.fillStyle = winGrad;
      ctx.fillRect(wx, wy, winW, wh);

      // Subtle crimson drapery valance on corners
      ctx.fillStyle = "rgba(104, 18, 27, 0.56)";
      ctx.fillRect(wx, wy, 4, wh * 0.72);
      ctx.fillRect(wx + winW - 4, wy, 4, wh * 0.72);

      // Warm chandelier globe accent
      ctx.fillStyle = "#FFFDF2";
      ctx.beginPath();
      ctx.arc(wx + winW * 0.5, wy + 4, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Prominent Royal Crimson Branded Waist Panel (y: -31 to -9)
    // Flanking minimal champagne-gold diamond ornaments
    ctx.fillStyle = "#D5C4A5";
    const drawDiamond = (dx: number, dy: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(dx, dy - r);
      ctx.lineTo(dx + r, dy);
      ctx.lineTo(dx, dy + r);
      ctx.lineTo(dx - r, dy);
      ctx.closePath();
      ctx.fill();
    };
    drawDiamond(cx + 16, -20, 2.8);
    drawDiamond(cx + coachW - 16, -20, 2.8);

    // Large clearly readable metallic gold serif brand lettering attached to coach hull
    drawMetallicBrandLettering(
      ctx,
      brandLabel,
      cx + coachW * 0.5,
      -19.5,
      coachFont,
      4.2,
      7,
    );

    // Vestibule gangway connector
    ctx.fillStyle = "#191211";
    ctx.fillRect(cx + coachW, -bodyH - 2, gap, bodyH - 3);
  }

  // Classic Broad-Gauge Indian Heritage Locomotive (Royal Red & Metallic Gold Livery)
  const lx = -locoLen;
  ctx.fillStyle = "#14100F";
  ctx.fillRect(lx + 14, -6, 36, 6);
  ctx.fillRect(lx + locoLen - 52, -6, 34, 6);

  ctx.fillStyle = "#2E2420";
  ctx.fillRect(lx + 8, -bodyH - 9, locoLen - 30, 5);

  const locoGrad = ctx.createLinearGradient(lx, -bodyH - 5, lx + locoLen, -5);
  locoGrad.addColorStop(0, "#6E1826");
  locoGrad.addColorStop(0.65, "#541C27");
  locoGrad.addColorStop(1, "#3A1019");
  ctx.fillStyle = locoGrad;

  ctx.beginPath();
  ctx.moveTo(lx, -bodyH - 5);
  ctx.lineTo(lx + locoLen - 22, -bodyH - 5);
  ctx.lineTo(lx + locoLen - 5, -bodyH + 13);
  ctx.lineTo(lx + locoLen + 2, -10);
  ctx.lineTo(lx + locoLen - 3, -5);
  ctx.lineTo(lx, -5);
  ctx.closePath();
  ctx.fill();

  // Signature Golden Chevron Stripe & Roof Trim on Locomotive
  ctx.strokeStyle = "#E5C66D";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(lx + 6, -10);
  ctx.lineTo(lx + locoLen - 4, -10);
  ctx.lineTo(lx + locoLen - 22, -bodyH + 3);
  ctx.stroke();

  ctx.fillStyle = "#DFBD69";
  ctx.fillRect(lx, -bodyH - 5, locoLen - 22, 2);

  // Brass Engine Louvers on upper flank
  ctx.fillStyle = "#B48D36";
  for (let gx = lx + 14; gx < lx + 72; gx += 7) {
    ctx.fillRect(gx, -bodyH + 5, 3.5, 11);
  }

  // Prominent Gold Brand Nameplate mounted directly on side of the Locomotive
  drawMetallicBrandLettering(
    ctx,
    brandLabel,
    lx + 54,
    -20,
    locoFont,
    2.6,
    5,
  );

  // Raked Cab Windshield & Twin Warm Headlamps
  ctx.fillStyle = "#F5DFB0";
  ctx.beginPath();
  ctx.moveTo(lx + locoLen - 38, -bodyH + 3);
  ctx.lineTo(lx + locoLen - 19, -bodyH + 3);
  ctx.lineTo(lx + locoLen - 10, -27);
  ctx.lineTo(lx + locoLen - 38, -27);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#FFF7DC";
  ctx.beginPath();
  ctx.arc(lx + locoLen - 1, -18, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function CinematicTrainHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [canvasFailed, setCanvasFailed] = useState(false);

  const brandLabel = BRAND_CONFIG.name.toUpperCase();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const sceneY = useTransform(scrollYProgress, [0, 1], ["0%", "8%"]);

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      const t = setTimeout(() => setCanvasFailed(true), 0);
      return () => clearTimeout(t);
    }

    const bodySerif =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--font-playfair")
        .trim() ||
      getComputedStyle(document.documentElement)
        .getPropertyValue("--font-cormorant")
        .trim() ||
      "Georgia, serif";
    const serifStack = `${bodySerif}, Georgia, serif`;

    let rafId = 0;
    let isVisible = true;
    const startTime = performance.now();

    const crestImg = new window.Image();
    crestImg.src = "/images/nowear-crest-light.webp";

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    observer.observe(canvas);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      if (!isVisible) return;

      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0) return;

      const isMobile = w < 640;
      const elapsedSec = (now - startTime) / 1000;

      // Step 1: Dark curtain -> Wide golden-hour Rajasthan establishing shot
      const introReveal = Math.min(1, Math.max(0, (elapsedSec - 0.1) / 1.25));

      // Step 2–7: Continuous 18s journey: distant approach -> camera zooms closer revealing brand name -> smooth side tracking -> train exits right edge cleanly
      const cycle = ((elapsedSec + 2.8) % 18) / 18;
      const totalSpan = w + (isMobile ? 960 : 1480);
      const trainX = -70 + cycle * totalSpan;
      const cameraTrackOffset = (cycle - 0.5) * (isMobile ? -38 : -96);

      // Camera gradually moves closer as train reaches foreground mid-frame (scale 0.58 -> 1.14 desktop / 0.84 mobile)
      const zoomBell = Math.sin(Math.min(1, cycle * 1.15) * Math.PI);
      const maxScale = isMobile ? 0.84 : 1.14;
      const minScale = isMobile ? 0.52 : 0.66;
      const trainScale = minScale + (maxScale - minScale) * (0.35 + 0.65 * zoomBell);

      // 1. Wide Rajasthan Golden-Hour Sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.75);
      skyGrad.addColorStop(0, "#161110");
      skyGrad.addColorStop(0.32, "#38221B");
      skyGrad.addColorStop(0.68, "#945C39");
      skyGrad.addColorStop(0.92, "#DDA866");
      skyGrad.addColorStop(1, "#F3D9A6");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      const sunX = w * 0.72 + cameraTrackOffset * 0.08;
      const sunY = h * 0.44;
      const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, w * 0.48);
      glow.addColorStop(0, "rgba(255, 240, 200, 0.56)");
      glow.addColorStop(0.32, "rgba(235, 178, 96, 0.28)");
      glow.addColorStop(0.7, "rgba(164, 92, 52, 0.1)");
      glow.addColorStop(1, "rgba(22, 17, 16, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h * 0.78);

      ctx.fillStyle = "rgba(255, 243, 214, 0.52)";
      ctx.beginPath();
      ctx.arc(sunX, sunY, isMobile ? 28 : 44, 0, Math.PI * 2);
      ctx.fill();

      // 2. Aravalli Hills & Thar Desert Dunes
      const drawRidge = (
        baseY: number,
        amp: number,
        phase: number,
        parallax: number,
        fillTop: string,
        fillBottom: string,
      ) => {
        const g = ctx.createLinearGradient(0, baseY - amp, 0, h * 0.78);
        g.addColorStop(0, fillTop);
        g.addColorStop(1, fillBottom);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, h);
        const step = isMobile ? 28 : 18;
        for (let x = -40; x <= w + 40; x += step) {
          const px = x - cameraTrackOffset * parallax;
          const y =
            baseY -
            Math.abs(Math.sin(px * 0.0023 + phase)) * amp -
            Math.cos(px * 0.0054 + phase * 1.4) * (amp * 0.25);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w + 40, h);
        ctx.closePath();
        ctx.fill();
      };

      drawRidge(h * 0.6, h * 0.13, 0.6, 0.12, "#5D4032", "#3B261E");
      drawRajasthaniPalaceRidge(ctx, cameraTrackOffset, h * 0.65, w, isMobile);
      drawRidge(h * 0.68, h * 0.09, 2.2, 0.34, "#7A5236", "#352319");

      // Golden heat haze layer
      const hazeGrad = ctx.createLinearGradient(0, h * 0.56, 0, h * 0.76);
      hazeGrad.addColorStop(0, "rgba(243, 217, 166, 0)");
      hazeGrad.addColorStop(0.68, "rgba(229, 185, 118, 0.22)");
      hazeGrad.addColorStop(1, "rgba(229, 185, 118, 0.04)");
      ctx.fillStyle = hazeGrad;
      ctx.fillRect(0, h * 0.56, w, h * 0.2);

      // 3. Desert Water Reservoir / Reflective Sarovar
      const viaductDeckY = h * 0.74;
      const waterTopY = h * 0.84;

      const waterGrad = ctx.createLinearGradient(0, waterTopY, 0, h);
      waterGrad.addColorStop(0, "#4F3728");
      waterGrad.addColorStop(0.4, "#2A1D16");
      waterGrad.addColorStop(1, "#140F0D");
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, waterTopY, w, h - waterTopY);

      if (!isMobile) {
        const reflY = waterTopY + (waterTopY - viaductDeckY) * 0.32;
        const reflStart = trainX - 660;
        const reflGrad = ctx.createLinearGradient(reflStart, reflY, trainX, reflY);
        reflGrad.addColorStop(0, "rgba(229, 185, 118, 0)");
        reflGrad.addColorStop(0.45, "rgba(255, 224, 156, 0.22)");
        reflGrad.addColorStop(0.85, "rgba(180, 48, 56, 0.16)");
        reflGrad.addColorStop(1, "rgba(255, 224, 156, 0.05)");
        ctx.fillStyle = reflGrad;
        for (let r = 0; r < 6; r++) {
          const ripple = Math.sin(elapsedSec * 1.9 + r) * 8;
          ctx.fillRect(reflStart + ripple, reflY + r * 4.5, 660, 1.6);
        }
      }

      // 4. Sandstone Rajasthani Multi-Arch Viaduct
      const bridgeOffset = cameraTrackOffset * 0.9;
      ctx.fillStyle = "#2A1E18";
      ctx.fillRect(0, viaductDeckY, w, 12);

      ctx.fillStyle = "#D4AF5A";
      ctx.fillRect(0, viaductDeckY, w, 1.8);

      const archSpan = isMobile ? 96 : 132;
      const archStart = (bridgeOffset % archSpan) - archSpan;
      ctx.fillStyle = "#1D1511";
      for (let ax = archStart; ax < w + archSpan; ax += archSpan) {
        ctx.fillRect(ax, viaductDeckY + 12, 18, waterTopY - viaductDeckY - 12);
        ctx.beginPath();
        ctx.moveTo(ax + 18, viaductDeckY + 12);
        ctx.lineTo(ax + archSpan, viaductDeckY + 12);
        ctx.lineTo(ax + archSpan, viaductDeckY + 48);
        ctx.arc(
          ax + 18 + (archSpan - 18) / 2,
          viaductDeckY + 48,
          (archSpan - 18) / 2,
          0,
          Math.PI,
          true,
        );
        ctx.closePath();
        ctx.fill();
      }

      // 5. Branded Royal Indian Luxury Express Train
      drawBrandedRoyalTrain(
        ctx,
        trainX,
        viaductDeckY,
        trainScale,
        isMobile,
        brandLabel,
        serifStack,
      );

      // 6. Subtle Foreground Sandstone Framing Columns
      if (!isMobile) {
        const fgSpan = 780;
        const fgOffset = ((cameraTrackOffset * 1.4) % fgSpan) - fgSpan;
        ctx.fillStyle = "rgba(22, 15, 13, 0.32)";
        for (let fx = fgOffset; fx < w + fgSpan; fx += fgSpan) {
          ctx.fillRect(fx, 0, 12, h);
        }
      }

      // 7. Cinema Curtain Dissolve with Brief Opening Brand Emblem Reveal
      if (introReveal < 1) {
        const curtainOpacity = 1 - introReveal;
        ctx.fillStyle = `rgba(17, 17, 17, ${curtainOpacity.toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);

        // Minimal royal fashion-house crest emblem in center during opening beat (0.0s -> 1.1s)
        const crestAlpha = Math.max(0, 1 - introReveal * 1.45);
        if (crestAlpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = crestAlpha;
          ctx.strokeStyle = "#D5C4A5";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(w * 0.5, h * 0.48, 42, 0, Math.PI * 2);
          ctx.stroke();

          if (crestImg.complete && crestImg.naturalWidth > 0) {
            const crestW = 48;
            const crestH = (crestW * crestImg.naturalHeight) / crestImg.naturalWidth;
            ctx.drawImage(
              crestImg,
              w * 0.5 - crestW * 0.5,
              h * 0.48 - crestH * 0.5,
              crestW,
              crestH,
            );
          } else {
            ctx.fillStyle = "#F7F4EE";
            ctx.font = `500 18px ${serifStack}`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(BRAND_CONFIG.shortMark, w * 0.5, h * 0.48);
          }
          ctx.restore();
        }
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [reduced, brandLabel]);

  return (
    <section
      ref={sectionRef}
      aria-label="Branded luxury royal train Rajasthan campaign"
      className="relative min-h-[86vh] w-full overflow-hidden bg-[#111111] text-[#F7F4EE] lg:min-h-[92vh]"
    >
      {/* Static Fallback / Reduced Motion Scene with Branded Royal Coaches */}
      {(reduced || canvasFailed) && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#161110] via-[#6E442D] to-[#140F0D]"
        >
          <svg
            viewBox="0 0 1440 800"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full opacity-95"
          >
            <circle cx="1040" cy="330" r="64" fill="#F6DFB0" opacity="0.45" />
            <path d="M0 530 L320 390 L680 480 L1080 350 L1440 490 L1440 800 L0 800 Z" fill="#472D22" />
            <rect x="860" y="395" width="220" height="75" fill="#352019" />
            <circle cx="970" cy="387" r="24" fill="#4D3127" />
            {/* Viaduct */}
            <rect x="0" y="576" width="1440" height="14" fill="#2A1E18" />
            <rect x="0" y="576" width="1440" height="2" fill="#D4AF5A" />
            {/* Royal Red & Metallic Gold Branded Coaches */}
            <rect x="190" y="514" width="320" height="60" fill="#6E131D" />
            <rect x="196" y="520" width="308" height="20" fill="#EFE4CE" />
            <rect x="190" y="514" width="320" height="2.5" fill="#DFBD69" />
            <rect x="190" y="542" width="320" height="2" fill="#DFBD69" />
            <rect x="218" y="524" width="264" height="12" fill="#F3CA7A" />
            <text
              x="350"
              y="561"
              fill="#E5C878"
              fontFamily="Georgia, serif"
              fontSize="16"
              fontWeight="600"
              letterSpacing="5"
              textAnchor="middle"
            >
              {brandLabel}
            </text>

            <rect x="524" y="514" width="320" height="60" fill="#6E131D" />
            <rect x="530" y="520" width="308" height="20" fill="#EFE4CE" />
            <rect x="524" y="514" width="320" height="2.5" fill="#DFBD69" />
            <rect x="524" y="542" width="320" height="2" fill="#DFBD69" />
            <rect x="552" y="524" width="264" height="12" fill="#F3CA7A" />
            <text
              x="684"
              y="561"
              fill="#E5C878"
              fontFamily="Georgia, serif"
              fontSize="16"
              fontWeight="600"
              letterSpacing="5"
              textAnchor="middle"
            >
              {brandLabel}
            </text>

            {/* Heritage Locomotive */}
            <path d="M858 514 L980 514 L1006 534 L1012 574 L858 574 Z" fill="#6E131D" />
            <rect x="858" y="514" width="122" height="2.5" fill="#DFBD69" />
            <text
              x="924"
              y="557"
              fill="#E5C878"
              fontFamily="Georgia, serif"
              fontSize="12"
              fontWeight="600"
              letterSpacing="3"
              textAnchor="middle"
            >
              {brandLabel}
            </text>
          </svg>
        </div>
      )}

      {/* Procedural Golden-Hour Rajasthan Cinema Canvas */}
      {!reduced && !canvasFailed && (
        <motion.div
          style={{ y: sceneY }}
          className="absolute inset-0 will-change-transform"
        >
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="block h-full w-full"
          />
        </motion.div>
      )}

      {/* Atmospheric Readability Vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111]/88 via-[#111111]/20 to-[#111111]/55" />

      {/* Editorial Brand & Campaign Typography Overlay (never blocks navigation) */}
      <motion.div
        style={reduced ? undefined : { y: textY }}
        className="relative z-10 mx-auto flex min-h-[86vh] max-w-7xl flex-col justify-between px-4 pt-24 pb-10 sm:px-6 lg:min-h-[92vh] lg:px-8 lg:pt-28 lg:pb-12"
      >
        <div className="max-w-2xl space-y-6">
          <motion.p
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: reduced ? 0 : 0.7, ease: LUXURY_EASE }}
            className="text-xs font-medium tracking-[0.2em] text-[#D5C4A5] sm:text-[13px]"
          >
            Nowear: wear the now
          </motion.p>

          <h1 className="font-campaign flex flex-wrap gap-x-4 text-5xl leading-[0.94] font-normal tracking-tight text-[#F7F4EE] sm:text-6xl lg:text-[4.65rem]">
            {HEADLINE_WORDS.map((word, idx) => (
              <span key={word} className="inline-block overflow-hidden">
                <motion.span
                  initial={reduced ? false : { y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.72,
                    delay: reduced ? 0 : 0.85 + idx * 0.08,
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
            transition={{ duration: 0.7, delay: reduced ? 0 : 1.35, ease: LUXURY_EASE }}
            className="max-w-lg text-sm font-medium tracking-[0.18em] text-[#D5C4A5] uppercase sm:text-base"
          >
            A WORLD OF STYLE. A JOURNEY OF ELEGANCE.
          </motion.p>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: reduced ? 0 : 1.55, ease: LUXURY_EASE }}
            className="pt-2"
          >
            <Link
              href="/collections/monolith-01"
              className="group inline-flex min-h-[48px] items-center gap-3 border border-[#F7F4EE] bg-[#F7F4EE] px-8 py-3.5 text-[11px] font-semibold tracking-[0.22em] text-[#111111] uppercase transition-all duration-300 hover:bg-[#541C27] hover:border-[#541C27] hover:text-[#F7F4EE]"
            >
              <span>Discover the Collection</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5" />
            </Link>
          </motion.div>
        </div>

        <motion.div
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: reduced ? 0 : 1.8 }}
          className="hidden items-center gap-3 text-[10px] tracking-[0.24em] text-[#D5C4A5]/90 uppercase sm:flex"
        >
          <span className="h-[1px] w-10 bg-[#D5C4A5]/60" />
          <span>Scroll to Enter Nowear</span>
        </motion.div>
      </motion.div>
    </section>
  );
}
