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
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.045,
            ease: "power3.out",
            clearProps: "transform",
          }
        );
      } else {
        gsap.fromTo(
          targets,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.62,
            stagger: 0.04,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: root,
              start: "top 88%",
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
          <React.Fragment key={`${word}-${index}`}>
            <span className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em]">
              <span className="word-reveal-item inline-block will-change-transform">
                {word}
              </span>
            </span>
            {index < words.length - 1 ? " " : null}
          </React.Fragment>
        ))}
      </span>
    </Tag>
  );
}
