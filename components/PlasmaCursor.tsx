"use client";

import { useEffect, useRef } from "react";

type Spark = {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: 0 | 1 | 2; // 0 = white, 1 = plasma violet, 2 = cyan glint
  glint: boolean;
};

type Ripple = {
  active: boolean;
  x: number;
  y: number;
  life: number;
  maxLife: number;
};

const MAX_SPARKS = 84;
const MAX_RIPPLES = 4;

export default function PlasmaCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!canvas || !ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      if (!finePointer && nextW === width && Math.abs(nextH - height) < 140) {
        return;
      }
      width = nextW;
      height = nextH;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Pre-allocated pools to avoid garbage collection pauses
    const sparks: Spark[] = Array.from({ length: MAX_SPARKS }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.4,
      size: 1.5,
      hue: 1,
      glint: false,
    }));
    let sparkCursor = 0;

    const ripples: Ripple[] = Array.from({ length: MAX_RIPPLES }, () => ({
      active: false,
      x: 0,
      y: 0,
      life: 0,
      maxLife: 0.42,
    }));
    let rippleCursor = 0;

    let visible = false;
    let hovering = false;
    let tx = -100;
    let ty = -100;
    let rx = -100;
    let ry = -100;
    let lastEmitX = -100;
    let lastEmitY = -100;
    let rafId = 0;
    let lastTime = performance.now();

    const spawnSpark = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      burst = false
    ) => {
      const s = sparks[sparkCursor];
      sparkCursor = (sparkCursor + 1) % MAX_SPARKS;
      s.active = true;
      s.x = x;
      s.y = y;
      s.vx = vx;
      s.vy = vy;
      s.life = 0;
      s.maxLife = burst
        ? 0.34 + Math.random() * 0.24
        : 0.24 + Math.random() * 0.24;
      s.size = burst ? 1.4 + Math.random() * 1.4 : 1.0 + Math.random() * 1.3;
      const r = Math.random();
      s.hue = r < 0.34 ? 0 : r < 0.86 ? 1 : 2;
      s.glint = Math.random() < (burst ? 0.45 : 0.22);
    };

    const spawnRipple = (x: number, y: number) => {
      const rp = ripples[rippleCursor];
      rippleCursor = (rippleCursor + 1) % MAX_RIPPLES;
      rp.active = true;
      rp.x = x;
      rp.y = y;
      rp.life = 0;
      rp.maxLife = 0.42;
    };

    const wake = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;

      const x = e.clientX;
      const y = e.clientY;
      const dx = visible ? x - tx : 0;
      const dy = visible ? y - ty : 0;

      tx = x;
      ty = y;

      if (!visible) {
        visible = true;
        rx = x;
        ry = y;
        lastEmitX = x;
        lastEmitY = y;
        if (finePointer && ring && dot) {
          ring.style.opacity = "1";
          dot.style.opacity = "1";
        }
      }

      const el = e.target as HTMLElement | null;
      hovering = Boolean(
        el?.closest("a, button, input, textarea, [role='button']")
      );

      // Emit cosmic sparks proportional to travel distance & pointer speed
      const dist = Math.hypot(x - lastEmitX, y - lastEmitY);
      const minStep = hovering ? 7 : 10;
      if (dist >= minStep) {
        const count = Math.min(4, Math.floor(dist / minStep));
        for (let i = 0; i < count; i++) {
          const frac = (i + 1) / count;
          const sx = lastEmitX + (x - lastEmitX) * frac;
          const sy = lastEmitY + (y - lastEmitY) * frac;
          const angle = Math.random() * Math.PI * 2;
          const scatter = 16 + Math.random() * 34;
          // Drift gently opposite cursor travel with soft organic scatter
          const vx = -dx * 1.4 + Math.cos(angle) * scatter;
          const vy = -dy * 1.4 + Math.sin(angle) * scatter + 8;
          spawnSpark(sx, sy, vx, vy, false);
        }
        lastEmitX = x;
        lastEmitY = y;
      }

      wake();
    };

    const onDown = (e: PointerEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      const count = e.pointerType === "touch" ? 9 : 13;

      spawnRipple(x, y);
      for (let i = 0; i < count; i++) {
        const angle =
          (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        const speed = 42 + Math.random() * 88;
        spawnSpark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, true);
      }
      wake();
    };

    const onLeave = () => {
      visible = false;
      if (ring && dot) {
        ring.style.opacity = "0";
        dot.style.opacity = "0";
      }
    };

    const loop = (now: number) => {
      rafId = 0;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      let needsNextFrame = false;

      // Update desktop plasma ring & dot
      if (finePointer && visible && ring && dot) {
        const dx = tx - rx;
        const dy = ty - ry;
        rx += dx * 0.18;
        ry += dy * 0.18;
        const scale = hovering ? 1.55 : 1;
        ring.style.transform = `translate3d(${rx - 16}px, ${ry - 16}px, 0) scale(${scale})`;
        dot.style.transform = `translate3d(${tx - 2}px, ${ty - 2}px, 0)`;
        if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
          needsNextFrame = true;
        }
      }

      // Draw cosmic sparks & click ripples
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < MAX_RIPPLES; i++) {
        const rp = ripples[i];
        if (!rp.active) continue;
        rp.life += dt;
        if (rp.life >= rp.maxLife) {
          rp.active = false;
          continue;
        }
        needsNextFrame = true;
        const t = rp.life / rp.maxLife;
        const ease = 1 - Math.pow(1 - t, 3);
        const radius = 6 + ease * 28;
        const alpha = (1 - t) * 0.45;

        ctx.beginPath();
        ctx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(167, 139, 250, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      const drag = Math.pow(0.06, dt);
      for (let i = 0; i < MAX_SPARKS; i++) {
        const s = sparks[i];
        if (!s.active) continue;
        s.life += dt;
        if (s.life >= s.maxLife) {
          s.active = false;
          continue;
        }
        needsNextFrame = true;

        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= drag;
        s.vy *= drag;

        const t = s.life / s.maxLife;
        const alpha = Math.pow(1 - t, 1.5);
        const radius = s.size * (1 - t * 0.55);

        const color =
          s.hue === 0
            ? `rgba(255, 255, 255, ${alpha})`
            : s.hue === 1
              ? `rgba(167, 139, 250, ${alpha})`
              : `rgba(147, 197, 253, ${alpha * 0.9})`;

        // Subtle streak along velocity vector
        const speed = Math.hypot(s.vx, s.vy);
        if (speed > 26) {
          const tail = Math.min(speed * 0.04, 7);
          const nx = s.vx / speed;
          const ny = s.vy / speed;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - nx * tail, s.y - ny * tail);
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.max(0.8, radius * 0.8);
          ctx.lineCap = "round";
          ctx.stroke();
        }

        // Glowing spark core
        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(0.5, radius), 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        // Crisp 4-point star glint on select sparks
        if (s.glint && alpha > 0.25) {
          const arm = radius * 3.1;
          ctx.beginPath();
          ctx.moveTo(s.x - arm, s.y);
          ctx.lineTo(s.x + arm, s.y);
          ctx.moveTo(s.x, s.y - arm);
          ctx.lineTo(s.x, s.y + arm);
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.65})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }

      if (needsNextFrame) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("mouseleave", onLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", resize);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[89] mix-blend-screen"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[90] hidden h-8 w-8 rounded-full border border-[#8b7aff]/60 opacity-0 mix-blend-screen transition-[opacity,border-color] duration-200 md:block"
        style={{
          boxShadow:
            "0 0 18px rgba(139, 122, 255, 0.45), inset 0 0 10px rgba(139, 122, 255, 0.25)",
        }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[91] hidden h-1 w-1 rounded-full bg-white opacity-0 md:block"
      />
    </>
  );
}
