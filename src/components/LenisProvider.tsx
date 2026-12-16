"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Skip Lenis on reduced-motion OR mobile/touch devices so native OS touch scroll runs at full speed with zero idle RAF loop
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    if (reducedMotion || isCoarsePointer) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.09,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const hashId = window.location.hash ? window.location.hash.slice(1) : "";
    let timerId: number | null = null;

    if (hashId) {
      timerId = window.setTimeout(() => {
        const target = document.getElementById(hashId);
        if (target) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(target, { offset: -72 });
          } else {
            const top = target.getBoundingClientRect().top + window.scrollY - 72;
            window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
          }
        }
      }, 120);
    } else if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }

    // Refresh ScrollTrigger only if scroll-triggered reveals exist on the active route
    if (ScrollTrigger.getAll().length === 0) {
      return () => {
        if (timerId !== null) window.clearTimeout(timerId);
      };
    }

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
      cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  return <>{children}</>;
}
