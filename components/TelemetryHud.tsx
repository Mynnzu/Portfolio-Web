"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRadio } from "@/components/RadioProvider";
import ScrambleText from "@/components/ScrambleText";
import { NAV_STATIONS, PROFILE } from "@/lib/data";
import { radioAudio } from "@/lib/audio";

function Oscilloscope({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // When sound is muted, draw a single crisp flat line and skip the 60fps loop
    // to save mobile CPU & battery.
    if (!active) {
      ctx.clearRect(0, 0, w, h);
      ctx.beginPath();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
      return;
    }

    let rafId = 0;
    let phase = 0;

    const draw = () => {
      rafId = window.requestAnimationFrame(draw);
      ctx.clearRect(0, 0, w, h);

      ctx.beginPath();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = "#a78bfa";

      const samples = radioAudio.getWaveformSamples();
      if (samples) {
        const slice = w / samples.length;
        for (let i = 0; i < samples.length; i++) {
          const v = (samples[i] - 128) / 128;
          const carrier = Math.sin(i * 0.25 + phase) * 0.22;
          const y = h / 2 + (v * 2.2 + carrier) * (h * 0.36);
          if (i === 0) ctx.moveTo(0, y);
          else ctx.lineTo(i * slice, y);
        }
        phase += 0.14;
      } else {
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
      }
      ctx.stroke();
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      width={56}
      height={16}
      aria-hidden="true"
      className="block"
    />
  );
}

export default function TelemetryHud() {
  const {
    station,
    gatePhase,
    soundEnabled,
    craftRegistration,
    malaysiaDescent,
    toggleSound,
    toggleQuickView,
    tuneTo,
    tuneStep,
  } = useRadio();

  const [roleIdx, setRoleIdx] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Cycle scrambling role subtitle like uixmat.dev
  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIdx((i) => (i + 1) % PROFILE.roles.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, []);

  if (gatePhase !== "ready") return null;

  const registeredPct = Math.round(craftRegistration * 100);
  const altitudeKm = Math.round(
    4800 * Math.pow(1 - malaysiaDescent * 0.945, 2.2) + 12
  );

  return (
    <>
      <header
        style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}
        className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-3 bg-gradient-to-b from-[#050507]/95 via-[#050507]/55 to-transparent px-4 pb-7 sm:px-7 sm:pb-8 sm:pt-6"
      >
        {/* TOP-LEFT: Identity, Role Scrambler, Socials & Frequency Readout */}
        <div className="pointer-events-auto flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              onClick={(e) => {
                e.preventDefault();
                tuneTo("/");
              }}
              className="hud-mono text-xs font-medium tracking-[0.06em] text-white transition hover:text-[#c4b5fd]"
            >
              {PROFILE.brand}
            </Link>
          </div>

          <div className="hud-mono min-h-[16px] truncate text-[10px] text-[var(--ink-secondary)] sm:text-[11px]">
            <ScrambleText text={PROFILE.roles[roleIdx]} />
          </div>

          {/* Monochrome social icons (hidden on compact mobile header; available in stations menu & Quick View) */}
          <div className="mt-0.5 hidden items-center gap-3 text-[var(--ink-secondary)] sm:flex">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              onMouseEnter={() => radioAudio.playTick(1400)}
              className="transition hover:text-white"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              onMouseEnter={() => radioAudio.playTick(1400)}
              className="transition hover:text-white"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              aria-label="Email Abdul Muhaimin"
              onMouseEnter={() => radioAudio.playTick(1400)}
              className="transition hover:text-white"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </a>
          </div>

          {/* Live receiver telemetry */}
          <div className="hud-mono mt-1 flex flex-col gap-0.5 text-[10px] text-[var(--ink-dim)]">
            <span>
              rx{" "}
              <ScrambleText
                text={`${station.freq} mhz · ${station.stationName}`}
                className="text-[var(--ink-secondary)]"
              />
            </span>
            {station.id === "craft" && (
              <span className="text-[#c4b5fd]">
                registered {registeredPct}%
              </span>
            )}
            {station.id === "malaysia" && (
              <span className="text-[#c4b5fd]">
                altitude {altitudeKm.toLocaleString()} km · {PROFILE.coordinates}
              </span>
            )}
          </div>
        </div>

        {/* TOP-RIGHT: Station Switcher, [esc], Resume PDF & Recruiter Quick-View */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <nav
            aria-label="Radio stations"
            className="hidden items-center gap-4 md:flex"
          >
            {NAV_STATIONS.map((s) => {
              const isActive = station.id === s.id;
              return (
                <Link
                  key={s.id}
                  href={s.path}
                  onClick={(e) => {
                    e.preventDefault();
                    tuneTo(s.path);
                  }}
                  onMouseEnter={() => radioAudio.playTick(1320)}
                  aria-current={isActive ? "page" : undefined}
                  className={`hud-mono flex items-center gap-1.5 transition ${
                    isActive
                      ? "text-white drop-shadow-[0_0_10px_rgba(139,122,255,0.85)]"
                      : "text-[var(--ink-secondary)] hover:text-white"
                  }`}
                >
                  <span>{s.label}</span>
                  <span
                    aria-hidden="true"
                    className={
                      isActive ? "text-[#a78bfa]" : "text-[var(--ink-dim)]"
                    }
                  >
                    {isActive ? "♦" : "◇"}
                  </span>
                </Link>
              );
            })}

            {station.id !== "home" && (
              <button
                type="button"
                onClick={() => tuneTo("/")}
                aria-label="Back to hydrogen line"
                className="hud-mono rounded border border-white/15 px-2 py-0.5 text-[10px] text-[var(--ink-secondary)] transition hover:border-[#8b7aff]/70 hover:text-white"
              >
                [esc]
              </button>
            )}
          </nav>

          {/* Recruiter utility bar */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a
              href={PROFILE.resumeUrl}
              download
              onMouseEnter={() => radioAudio.playTick(1180)}
              className="hud-mono hidden rounded border border-white/12 bg-white/[0.03] px-2.5 py-1 text-[10px] text-[var(--ink-secondary)] transition hover:border-[#8b7aff]/60 hover:text-white sm:inline-block"
            >
              resume ↓
            </a>
            <button
              type="button"
              onClick={toggleQuickView}
              className="hud-mono rounded border border-[#8b7aff]/35 bg-[#8b7aff]/10 px-2.5 py-1.5 text-[10px] text-[#d8d0ff] transition hover:border-[#8b7aff] hover:bg-[#8b7aff]/20 hover:text-white sm:py-1"
            >
              quick view
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close stations" : "Open stations"}
              aria-expanded={mobileMenuOpen}
              className="hud-mono rounded border border-white/18 bg-[#09090e]/85 px-2.5 py-1.5 text-[10px] text-white md:hidden"
            >
              {mobileMenuOpen ? "✕" : "stations"}
            </button>
          </div>

          {/* Compact mobile station sheet */}
          {mobileMenuOpen && (
            <div className="mt-1 flex w-52 flex-col gap-1 rounded-xl border border-white/15 bg-[#09090f]/95 p-3 shadow-2xl md:hidden">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  tuneTo("/");
                }}
                className={`hud-mono flex items-center justify-between py-2 text-left ${
                  station.id === "home"
                    ? "text-white"
                    : "text-[var(--ink-secondary)]"
                }`}
              >
                <span>Home</span>
                <span>{station.id === "home" ? "♦" : "◇"}</span>
              </button>
              {NAV_STATIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    tuneTo(s.path);
                  }}
                  className={`hud-mono flex items-center justify-between py-2 text-left ${
                    station.id === s.id
                      ? "text-white"
                      : "text-[var(--ink-secondary)]"
                  }`}
                >
                  <span>{s.label}</span>
                  <span>{station.id === s.id ? "♦" : "◇"}</span>
                </button>
              ))}
              <div className="mt-1.5 flex items-center justify-between border-t border-white/10 pt-2.5">
                <a
                  href={PROFILE.resumeUrl}
                  download
                  onClick={() => setMobileMenuOpen(false)}
                  className="hud-mono text-[10px] text-[#c4b5fd]"
                >
                  resume ↓
                </a>
                <div className="hud-mono flex items-center gap-3 text-[10px] text-[var(--ink-secondary)]">
                  <a href={PROFILE.github} target="_blank" rel="noreferrer">
                    GH
                  </a>
                  <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                    IN
                  </a>
                  <a href={`mailto:${PROFILE.email}`}>Mail</a>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* BOTTOM HUD BAR */}
      <footer
        style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between gap-4 bg-gradient-to-t from-[#050507]/95 via-[#050507]/55 to-transparent px-4 pt-9 sm:px-7 sm:pb-6 sm:pt-10"
      >
        {/* BOTTOM-LEFT: Oscilloscope & Sound Toggle */}
        <div className="pointer-events-auto">
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            className="hud-mono group flex items-center gap-2.5 text-[var(--ink-secondary)] transition hover:text-white"
          >
            <Oscilloscope active={soundEnabled} />
            <span>{soundEnabled ? "sound on" : "sound off"}</span>
          </button>
        </div>

        {/* BOTTOM-CENTER: Contextual Guidance Prompt */}
        <p className="hud-mono hidden text-center text-[10px] text-[var(--ink-dim)] lg:block">
          {station.id === "craft" && registeredPct >= 99
            ? "Explore timeline & hover tools to inspect · [←] [→] to tune"
            : station.hint}
        </p>

        {/* BOTTOM-RIGHT: Station Tuner */}
        <div className="pointer-events-auto flex flex-col items-end gap-2.5">
          <div className="hud-mono flex items-center gap-2 text-[var(--ink-secondary)]">
            <button
              type="button"
              onClick={() => tuneStep(-1)}
              aria-label="Previous frequency"
              className="rounded border border-white/12 px-1.5 py-0.5 text-[10px] transition hover:border-[#8b7aff]/70 hover:text-white"
            >
              ←
            </button>
            <span className="text-[10px] text-[var(--ink-dim)]">tune</span>
            <button
              type="button"
              onClick={() => tuneStep(1)}
              aria-label="Next frequency"
              className="rounded border border-white/12 px-1.5 py-0.5 text-[10px] transition hover:border-[#8b7aff]/70 hover:text-white"
            >
              →
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
