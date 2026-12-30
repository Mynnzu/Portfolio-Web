"use client";

import { useEffect, useState } from "react";

const GLYPHS = "!<>-_\\/[]{}—=+*^?#01";

type ScrambleTextProps = {
  text: string;
  className?: string;
  durationMs?: number;
};

export default function ScrambleText({
  text,
  className = "",
  durationMs = 460,
}: ScrambleTextProps) {
  const [frameState, setFrameState] = useState<{
    target: string;
    display: string;
    glitching: boolean;
  }>({ target: text, display: text, glitching: false });

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const lockedCount = Math.floor(progress * text.length);

      let out = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === " " || i < lockedCount) {
          out += ch;
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }

      if (progress < 1) {
        setFrameState({ target: text, display: out, glitching: true });
        rafId = window.requestAnimationFrame(step);
      } else {
        setFrameState({ target: text, display: text, glitching: false });
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [text, durationMs]);

  const active = frameState.target === text;
  const shownText = active ? frameState.display : text;
  const isGlitching = active && frameState.glitching;

  return (
    <span className={`${className} ${isGlitching ? "chroma-glitch" : ""}`}>
      {shownText}
    </span>
  );
}
