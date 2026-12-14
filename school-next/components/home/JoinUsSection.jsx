"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

export const defaultJoinUsData = {
  eyebrow: "Admissions Open 2026",
  heading: "Become Industry Ready",
  subtext:
    "Step into a solar-powered learning ecosystem with accredited degrees, real-world labs, and global career pathways.",
  buttonLabel: "Join Us Now",
  buttonLink: "/contact",
};

export default function JoinUsSection({ joinUsData }) {
  const sectionRef = React.useRef(null);
  const targetProgressRef = React.useRef(0);
  const smoothProgressRef = React.useRef(0);
  const [progress, setProgress] = React.useState(0);

  const eyebrow = joinUsData?.eyebrow ?? defaultJoinUsData.eyebrow;
  const heading = joinUsData?.heading ?? defaultJoinUsData.heading;
  const subtext = joinUsData?.subtext ?? defaultJoinUsData.subtext;
  const buttonLabel = joinUsData?.buttonLabel ?? defaultJoinUsData.buttonLabel;
  const buttonLink = joinUsData?.buttonLink ?? defaultJoinUsData.buttonLink;

  React.useEffect(() => {
    let frameId;

    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      const startTrigger = windowHeight * 0.96;
      const endTrigger = windowHeight * 0.48;
      const raw =
        (startTrigger - rect.top) / Math.max(1, startTrigger - endTrigger);
      targetProgressRef.current = Math.min(1, Math.max(0, raw));
    };

    const animate = () => {
      const diff = targetProgressRef.current - smoothProgressRef.current;
      if (Math.abs(diff) > 0.0005) {
        smoothProgressRef.current += diff * 0.09;
        setProgress(smoothProgressRef.current);
      }
      frameId = requestAnimationFrame(animate);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    frameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      cancelAnimationFrame(frameId);
    };
  }, []);

  // Smooth cubic ease-out curve for the Genie expansion from bottom-center
  const eased = 1 - Math.pow(1 - progress, 3);

  const scaleX = 0.32 + 0.68 * eased;
  const scaleY = 0.35 + 0.65 * eased;
  const translateY = (1 - eased) * 72;
  const rotateX = (1 - eased) * 24;
  const borderRadius = 80 - 52 * eased;
  const opacity = Math.min(1, progress * 1.6);

  const innerProgress = Math.min(1, Math.max(0, (eased - 0.25) / 0.75));

  return (
    <section
      ref={sectionRef}
      className="relative z-20 bg-background pt-6 pb-16 md:pt-8 md:pb-24"
      style={{ perspective: "1100px" }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* ---------------- GENIE-EXPANDING SOLAR CARD ---------------- */}
        <div
          style={{
            transformOrigin: "bottom center",
            transform: `translate3d(0, ${translateY}px, 0) rotateX(${rotateX}deg) scale(${scaleX}, ${scaleY})`,
            borderRadius: `${borderRadius}px`,
            opacity,
            willChange: "transform, opacity, border-radius",
          }}
          className="relative overflow-hidden border border-border/80 bg-card/90 px-6 py-12 text-center shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)] backdrop-blur-md sm:px-12 md:py-16 dark:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.45)]"
        >
          {/* Subtle Solar Corona & Inner Orbital Arcs with Glowing Planet Nodes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          >
            {/* Soft warm solar corona behind the headline */}
            <div className="absolute top-1/2 left-1/2 h-44 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/10 blur-2xl" />

            {/* Left orbit arc + glowing amber planet */}
            <div className="absolute -top-24 -left-24 h-64 w-64 rounded-full border border-dashed border-foreground/10">
              <span className="absolute right-7 bottom-7 h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.85)]" />
            </div>

            {/* Right orbit arc + glowing sky planet */}
            <div className="absolute -right-24 -bottom-28 h-72 w-72 rounded-full border border-dashed border-foreground/10">
              <span className="absolute top-8 left-8 h-2.5 w-2.5 rounded-full bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.85)]" />
            </div>
          </div>

          {/* Solar-Accented Typography & CTA Button */}
          <div
            style={{
              opacity: innerProgress,
              transform: `translateY(${(1 - innerProgress) * 16}px) scale(${0.92 + 0.08 * innerProgress})`,
            }}
            className="mx-auto flex max-w-3xl flex-col items-center"
          >
            {eyebrow && (
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold tracking-widest text-amber-600 uppercase dark:text-amber-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{eyebrow}</span>
              </div>
            )}

            <h2 className="bg-gradient-to-r from-slate-900 via-amber-600 to-slate-900 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl md:text-5xl dark:from-white dark:via-amber-400 dark:to-white">
              {heading}
            </h2>

            {subtext && (
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {subtext}
              </p>
            )}

            {buttonLabel && (
              <div className="mt-7">
                <Button
                  asChild
                  size="lg"
                  className="h-12 rounded-full bg-foreground px-9 text-sm font-semibold text-background shadow-md transition-all duration-300 hover:scale-105 hover:bg-foreground/90 hover:shadow-[0_0_24px_rgba(245,158,11,0.28)]"
                >
                  <Link
                    href={buttonLink || "/contact"}
                    className="inline-flex items-center gap-2"
                  >
                    <span>{buttonLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
