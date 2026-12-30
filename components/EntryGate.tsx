"use client";

import { useEffect } from "react";
import { useRadio } from "@/components/RadioProvider";
import { PROFILE } from "@/lib/data";

export default function EntryGate() {
  const { gatePhase, enterTransmission, skipIntro } = useRadio();

  useEffect(() => {
    if (gatePhase === "ready") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [gatePhase]);

  if (gatePhase === "ready") return null;

  return (
    <div
      style={{
        paddingTop: "max(1.5rem, env(safe-area-inset-top))",
        paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
      }}
      className="fixed inset-0 z-40 flex h-[100dvh] flex-col items-center justify-between px-5 text-center sm:px-6"
      role="dialog"
      aria-modal="true"
      aria-label="Transmission entry"
    >
      {/* Top subtle telemetry marker */}
      <div className="hud-mono text-[var(--ink-dim)]">
        {gatePhase === "intro" ? (
          <span className="text-[var(--ink-secondary)]">
            signal acquired · {PROFILE.coordinates}
          </span>
        ) : (
          <span>rx 1420.406 mhz · {PROFILE.brand}</span>
        )}
      </div>

      {/* Center actions beneath the WebGL shimmering particle wordmark */}
      {gatePhase === "gate" ? (
        <div className="mt-36 flex flex-col items-center gap-6 sm:mt-44">
          <p className="hud-mono tracking-[0.14em] text-[var(--ink-secondary)]">
            incoming transmission<span className="cursor-blink">_</span>
          </p>

          <div className="hud-mono flex items-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => enterTransmission(true)}
              className="text-white transition hover:text-[#c4b5fd] hover:drop-shadow-[0_0_12px_rgba(139,122,255,0.85)]"
            >
              Enter with sound
            </button>
            <span className="text-[var(--ink-dim)]" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() => enterTransmission(false)}
              className="text-[var(--ink-secondary)] transition hover:text-white"
            >
              Enter in silence
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-40 flex flex-col items-center gap-3">
          <p className="hud-mono text-[var(--ink-secondary)]">
            locking frequency · kuala lumpur
          </p>
        </div>
      )}

      {/* Bottom whisper or Skip control */}
      <div className="flex w-full max-w-5xl items-center justify-center sm:justify-between">
        <span
          className="hud-mono hidden text-[var(--ink-dim)] sm:inline"
          aria-hidden="true"
        >
          {gatePhase === "gate" ? "3.14° n · 101.69° e" : ""}
        </span>
        <p className="hud-mono text-[var(--ink-dim)]">
          {gatePhase === "gate"
            ? "Headphones on. The signal is faint."
            : "establishing spatial link..."}
        </p>
        <div className="hidden min-w-[84px] text-right sm:block">
          {gatePhase === "intro" && (
            <button
              type="button"
              onClick={skipIntro}
              className="hud-mono text-[var(--ink-secondary)] transition hover:text-white"
            >
              skip [esc]
            </button>
          )}
        </div>
        {gatePhase === "intro" && (
          <button
            type="button"
            onClick={skipIntro}
            className="hud-mono ml-4 text-[var(--ink-secondary)] transition hover:text-white sm:hidden"
          >
            skip
          </button>
        )}
      </div>
    </div>
  );
}
