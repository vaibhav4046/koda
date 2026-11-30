"use client";

import { useEffect } from "react";
import { lookAt } from "@/components/mascot/DotMascot";

/**
 * Staggered entrance for every [data-reveal-root] below the fold. Content is visible by default
 * (no JS, headless, above the fold); only blocks still offscreen at mount are set to "pending".
 * When a block enters view it fades up and the mascots glance toward it.
 */
export default function RevealOnScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const roots = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal-root]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.dataset.reveal = "shown";
          io.unobserve(el);
          const r = el.getBoundingClientRect();
          lookAt(r.left + r.width / 2, r.top + Math.min(r.height, 200) / 2);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    for (const el of roots) {
      if (el.getBoundingClientRect().top < window.innerHeight) continue;
      Array.from(el.children).forEach((child, i) => (child as HTMLElement).style.setProperty("--i", String(i)));
      el.dataset.reveal = "pending";
      io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  return null;
}
