"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface WordRevealHeadingProps {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  eager?: boolean;
}

export function WordRevealHeading({
  text,
  as: Tag = "h2",
  className = "",
  eager = false,
}: WordRevealHeadingProps) {
  const containerRef = useRef<HTMLHeadingElement>(null);
  const words = text.trim().split(/\s+/);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const targets = root.querySelectorAll<HTMLElement>(".word-reveal-item");
      if (targets.length === 0) return;

      if (prefersReduced) {
        gsap.set(targets, { yPercent: 0, opacity: 1 });
        return;
      }

      if (eager) {
        gsap.fromTo(
          targets,
          { yPercent: 100, opacity: 0, willChange: "transform" },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.035,
            ease: "power3.out",
            clearProps: "transform,willChange",
          }
        );
      } else {
        gsap.fromTo(
          targets,
          { yPercent: 105, opacity: 0, willChange: "transform" },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.52,
            stagger: 0.045,
            ease: "power3.out",
            clearProps: "transform,willChange",
            scrollTrigger: {
              trigger: root,
              start: "top 92%",
              once: true,
            },
          }
        );
      }
    },
    { scope: containerRef, dependencies: [text, eager] }
  );

  return (
    <Tag ref={containerRef} className={className} aria-label={text}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline">
        {words.map((word, index) => (
          <span
            key={`${word}-${index}`}
            className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em] mr-[0.28em] last:mr-0"
          >
            <span className="word-reveal-item inline-block">{word}</span>
          </span>
        ))}
      </span>
    </Tag>
  );
}
