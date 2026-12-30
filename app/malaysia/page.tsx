"use client";

import { useEffect } from "react";
import { useRadio } from "@/components/RadioProvider";
import ScrambleText from "@/components/ScrambleText";
import { PROFILE } from "@/lib/data";

export default function MalaysiaStationPage() {
  const { scrollTargetRef, malaysiaDescent, setMalaysiaDescent, tuneTo } =
    useRadio();

  useEffect(() => {
    let rafId = 0;
    let lastPct = -1;

    const syncScroll = () => {
      rafId = 0;
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      scrollTargetRef.current = p;

      const pct = Math.round(p * 200);
      if (pct !== lastPct) {
        lastPct = pct;
        setMalaysiaDescent(p);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncScroll);
    };

    syncScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [scrollTargetRef, setMalaysiaDescent]);

  const altitudeKm = Math.round(
    4800 * Math.pow(1 - malaysiaDescent * 0.945, 2.2) + 12
  );

  const stage =
    malaysiaDescent < 0.34
      ? {
          code: "ORBIT // SOUTHEAST ASIA",
          title: "Malaysia from orbit",
          copy: "Across the Strait of Malacca and South China Sea — Peninsular Malaysia and Borneo illuminated in the dark.",
        }
      : malaysiaDescent < 0.72
        ? {
            code: "APPROACH // TITIWANGSA & KLANG VALLEY",
            title: "Descending toward Kuala Lumpur",
            copy: "Tracking down the granite Titiwangsa spine into the Klang Valley basin at 3.14° N, 101.69° E.",
          }
        : {
            code: "LOCKED // KUALA LUMPUR · SETAPAK",
            title: "Home base — Kuala Lumpur",
            copy: "Software Engineering at UniKL MIIT, active in Google Developer Group KL, building modern web and AI experiences.",
          };

  const scrollToDescent = (target: number) => {
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    window.scrollTo({
      top: target * maxScroll,
      behavior: "smooth",
    });
  };

  return (
    <div className="relative h-[260svh] w-full sm:h-[320vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-end px-5 pb-24 sm:px-10">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 md:flex-row md:items-end md:justify-between">
          {/* Live Orbital Stage Caption */}
          <div className="max-w-lg">
            <p className="hud-mono text-[10px] uppercase tracking-[0.16em] text-[#a78bfa]">
              <ScrambleText text={stage.code} />
            </p>
            <h1 className="chroma-glow mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
              {stage.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {stage.copy}
            </p>

            {malaysiaDescent > 0.72 && (
              <div className="hud-mono mt-4 flex flex-wrap gap-4 text-[11px]">
                <button
                  type="button"
                  onClick={() => tuneTo("/signal")}
                  className="text-white underline decoration-[#8b7aff] underline-offset-4 transition hover:text-[#c4b5fd]"
                >
                  Connect from anywhere ↗
                </button>
                <a
                  href={PROFILE.resumeUrl}
                  download
                  className="text-[var(--ink-secondary)] transition hover:text-white"
                >
                  Download resume ↓
                </a>
              </div>
            )}
          </div>

          {/* Altitude Telemetry & Interactive Scrubber */}
          <div className="w-full max-w-xs border-t border-white/10 pt-4 md:border-t-0 md:pt-0">
            <div className="hud-mono mb-2 flex items-baseline justify-between text-[10px]">
              <span className="text-[var(--ink-dim)]">altitude</span>
              <span className="text-sm font-medium text-white">
                {altitudeKm.toLocaleString()} km
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={1}
              step={0.005}
              value={malaysiaDescent}
              aria-label="Scrub orbital descent altitude"
              onChange={(e) => {
                const maxScroll = Math.max(
                  document.documentElement.scrollHeight - window.innerHeight,
                  1
                );
                window.scrollTo({
                  top: parseFloat(e.target.value) * maxScroll,
                  behavior: "instant" as ScrollBehavior,
                });
              }}
              className="telemetry-slider w-full"
            />

            <div className="hud-mono mt-2.5 flex items-center justify-between text-[10px]">
              <span className="text-[var(--ink-dim)]">
                {PROFILE.coordinates}
              </span>
              <button
                type="button"
                onClick={() =>
                  scrollToDescent(malaysiaDescent > 0.75 ? 0 : 1)
                }
                className="text-[#c4b5fd] transition hover:text-white"
              >
                {malaysiaDescent > 0.75 ? "return to orbit ↑" : "descend ↓"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
