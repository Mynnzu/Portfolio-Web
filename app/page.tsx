"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRadio } from "@/components/RadioProvider";
import { HOME_WAYPOINTS, PROFILE, projects, skills } from "@/lib/data";

/** Smooth bell-curve opacity envelope around a target depth progress */
function zoneOpacity(progress: number, center: number, halfWidth: number) {
  const dist = Math.abs(progress - center);
  if (dist >= halfWidth) return 0;
  const n = 1 - dist / halfWidth;
  return n * n * (3 - 2 * n);
}

export default function HomePage() {
  const {
    gatePhase,
    homeProgress,
    scrollTargetRef,
    setHomeProgress,
    flyToHomeProgress,
    tuneTo,
  } = useRadio();

  useEffect(() => {
    let rafId = 0;
    let lastCommitted = -1;

    const syncScroll = () => {
      rafId = 0;
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      scrollTargetRef.current = p;

      // Throttle React state updates to avoid redundant renders during 120Hz touch inertia
      if (Math.abs(p - lastCommitted) >= 0.004 || p === 0 || p === 1) {
        lastCommitted = p;
        setHomeProgress(p);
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
  }, [scrollTargetRef, setHomeProgress]);

  // Clean non-overlapping depth envelopes across 6 spatial stops
  const heroAlpha = Math.max(0, 1 - homeProgress / 0.11);
  const aboutAlpha = zoneOpacity(homeProgress, 0.19, 0.095);
  const cutimateAlpha = zoneOpacity(homeProgress, 0.38, 0.095);
  const deenseekAlpha = zoneOpacity(homeProgress, 0.57, 0.095);
  const auraAlpha = zoneOpacity(homeProgress, 0.76, 0.095);
  const closingAlpha = Math.max(0, Math.min(1, (homeProgress - 0.86) / 0.08));

  const [cutimate, deenseek, aura] = projects;

  const activeWaypointIdx = HOME_WAYPOINTS.reduce((bestIdx, wp, idx) => {
    const bestDist = Math.abs(homeProgress - HOME_WAYPOINTS[bestIdx].progress);
    const curDist = Math.abs(homeProgress - wp.progress);
    return curDist < bestDist ? idx : bestIdx;
  }, 0);

  return (
    <div className="relative h-[460svh] w-full sm:h-[620vh]">
      {gatePhase === "ready" && (
        <>
          {/* FIXED SPATIAL STAGE synchronized with the WebGL Z-Axis Tunnel */}
          <div className="pointer-events-none fixed inset-0 z-10 flex h-[100dvh] items-center justify-center px-5 sm:px-6">
            {/* DEPTH 0: Hero Introduction */}
            <section
              aria-label="Hero introduction"
              style={{
                opacity: heroAlpha,
                transform: `translate3d(0, ${-homeProgress * 95}px, 0) scale(${1 + homeProgress * 0.2})`,
                pointerEvents: heroAlpha > 0.25 ? "auto" : "none",
              }}
              className="absolute mx-auto w-full max-w-2xl px-1 will-change-transform sm:px-2"
            >
              <p className="hud-mono flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-[#a78bfa] sm:text-[11px]">
                <span>Hello there, I&apos;m Muhaimin</span>
                <span aria-hidden="true" className="text-sm text-white">
                  ✳
                </span>
              </p>

              <h1 className="chroma-glow mt-2.5 text-[34px] font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:mt-3 sm:text-6xl">
                Thoughtful code.
                <br />
                <span className="bg-gradient-to-r from-white via-[#d8d0ff] to-[#8b7aff] bg-clip-text text-transparent">
                  Useful things.
                </span>
                <br />A little curiosity.
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#9a9aa6] sm:mt-5 sm:text-lg">
                A junior software developer based in{" "}
                <Link
                  href="/malaysia"
                  onClick={(e) => {
                    e.preventDefault();
                    tuneTo("/malaysia");
                  }}
                  className="inline-signal-link"
                >
                  Kuala Lumpur
                </Link>
                , pursuing Software Engineering at UniKL MIIT — turning ideas
                into friendly web &amp; AI experiences with React, Next.js, and
                a love for solving problems.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3">
                <button
                  type="button"
                  onClick={() => tuneTo("/work")}
                  className="hud-mono rounded-full border border-white bg-white px-4 py-2 text-[11px] font-medium text-[#050507] transition hover:bg-[#d8d0ff] sm:px-5 sm:py-2.5 sm:text-xs"
                >
                  Explore my work ↗
                </button>
                <a
                  href={PROFILE.resumeUrl}
                  download
                  className="hud-mono rounded-full border border-white/18 bg-white/[0.03] px-4 py-2 text-[11px] text-white transition hover:border-[#8b7aff] sm:px-5 sm:py-2.5 sm:text-xs"
                >
                  Download resume ↓
                </a>
                <button
                  type="button"
                  onClick={() => flyToHomeProgress(0.19)}
                  className="hud-mono hidden text-[11px] text-[var(--ink-secondary)] transition hover:text-white sm:ml-auto sm:inline-block"
                >
                  a little about me ↓
                </button>
              </div>

              {/* Signature hairline divider with subtle sine wave */}
              <div className="mt-6 flex items-center gap-3 sm:mt-8 sm:gap-4">
                <svg
                  width="34"
                  height="12"
                  viewBox="0 0 34 12"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0 text-[#8b7aff]"
                >
                  <path
                    d="M1 6 C5 1, 9 1, 13 6 C17 11, 21 11, 25 6 C28 2, 31 3, 33 6"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="h-px flex-1 bg-white/12" />
                <span className="hud-mono text-[10px] text-[var(--ink-dim)]">
                  based in malaysia · building for the web
                </span>
              </div>
            </section>

            {/* DEPTH 1: About Introduction ("Curious mind. Builder at heart.") */}
            <section
              aria-label="About Abdul Muhaimin"
              style={{
                opacity: aboutAlpha,
                transform: `translate3d(0, ${(0.19 - homeProgress) * 90}px, 0)`,
                pointerEvents: aboutAlpha > 0.25 ? "auto" : "none",
              }}
              className="absolute mx-auto w-full max-w-2xl px-2"
            >
              <p className="hud-mono text-[10px] uppercase tracking-[0.16em] text-[#a78bfa]">
                a little about me · {PROFILE.coordinates}
              </p>

              <h2 className="chroma-glow mt-2 text-2xl font-semibold leading-[1.14] tracking-[-0.035em] text-white sm:mt-2.5 sm:text-5xl">
                Curious mind.{" "}
                <span className="text-[#c4b5fd]">Builder at heart.</span>
              </h2>

              <p className="mt-3.5 text-sm leading-relaxed text-[#9a9aa6] sm:mt-5 sm:text-lg">
                I&apos;m Muhaimin, a junior software developer from Malaysia. I
                enjoy taking a tricky problem and turning it into something
                simple, useful, and enjoyable to use — building{" "}
                <Link
                  href="/work"
                  onClick={(e) => {
                    e.preventDefault();
                    tuneTo("/work");
                  }}
                  className="inline-signal-link"
                >
                  Cutimate
                </Link>
                ,{" "}
                <Link
                  href="/work"
                  onClick={(e) => {
                    e.preventDefault();
                    tuneTo("/work");
                  }}
                  className="inline-signal-link"
                >
                  DeenSeek
                </Link>
                , and{" "}
                <Link
                  href="/work"
                  onClick={(e) => {
                    e.preventDefault();
                    tuneTo("/work");
                  }}
                  className="inline-signal-link"
                >
                  Aura
                </Link>{" "}
                while mentoring FYP teams and Gemini Educators.
              </p>

              <p className="mt-3 text-sm leading-7 text-[var(--ink-secondary)]">
                You&apos;ll find me exploring AI tools, experimenting with
                interfaces, and caring about the little details that make a
                digital experience feel human.
              </p>

              {/* Dynamic Telemetry Values Strip */}
              <div className="mt-5 grid grid-cols-3 divide-x divide-white/10 rounded-xl border border-white/10 bg-[#08080e]/92 py-3.5 sm:mt-7 sm:py-4">
                <div className="px-3 text-center">
                  <strong className="block text-2xl font-semibold text-white">
                    {String(projects.length).padStart(2, "0")}
                  </strong>
                  <span className="hud-mono text-[9px] text-[var(--ink-dim)]">
                    projects shipped
                  </span>
                </div>
                <div className="px-3 text-center">
                  <strong className="block text-2xl font-semibold text-[#c4b5fd]">
                    {String(skills.length).padStart(2, "0")}
                  </strong>
                  <span className="hud-mono text-[9px] text-[var(--ink-dim)]">
                    tools in toolkit
                  </span>
                </div>
                <div className="px-3 text-center">
                  <strong className="block text-2xl font-semibold text-white">
                    ∞
                  </strong>
                  <span className="hud-mono text-[9px] text-[var(--ink-dim)]">
                    left to discover
                  </span>
                </div>
              </div>

              <div className="hud-mono mt-5 flex flex-wrap items-center justify-between gap-3 text-[11px]">
                <button
                  type="button"
                  onClick={() => flyToHomeProgress(0.38)}
                  className="text-[var(--ink-secondary)] transition hover:text-white"
                >
                  continue into projects ↓
                </button>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => tuneTo("/craft")}
                    className="text-[#c4b5fd] transition hover:text-white"
                  >
                    journey &amp; toolkit →
                  </button>
                  <button
                    type="button"
                    onClick={() => tuneTo("/signal")}
                    className="text-[var(--ink-secondary)] transition hover:text-white"
                  >
                    let&apos;s build together ↗
                  </button>
                </div>
              </div>
            </section>

            {/* DEPTH 2: Cutimate Landmark Metadata */}
            <section
              aria-label="Cutimate landmark"
              style={{
                opacity: cutimateAlpha,
                pointerEvents: cutimateAlpha > 0.25 ? "auto" : "none",
              }}
              className="absolute inset-x-0 bottom-[19vh] mx-auto flex max-w-3xl flex-col items-center px-6 text-center md:items-start md:text-left"
            >
              <span className="hud-mono text-[10px] uppercase tracking-[0.14em] text-[#a78bfa]">
                {cutimate.freqTag} · {cutimate.year}
              </span>
              <p className="mt-1.5 max-w-md text-sm text-[var(--ink-secondary)]">
                {cutimate.tagline}
              </p>
              <div className="hud-mono mt-3 flex flex-wrap items-center gap-4 text-[11px]">
                <a
                  href={cutimate.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-white transition hover:text-[#c4b5fd]"
                >
                  Explore project ↗
                </a>
                <a
                  href={cutimate.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--ink-secondary)] transition hover:text-white"
                >
                  Source code ↗
                </a>
                <button
                  type="button"
                  onClick={() => tuneTo("/work")}
                  className="text-[var(--ink-dim)] transition hover:text-white"
                >
                  Open in /work →
                </button>
              </div>
            </section>

            {/* DEPTH 3: DeenSeek Landmark Metadata */}
            <section
              aria-label="DeenSeek landmark"
              style={{
                opacity: deenseekAlpha,
                pointerEvents: deenseekAlpha > 0.25 ? "auto" : "none",
              }}
              className="absolute inset-x-0 bottom-[19vh] mx-auto flex max-w-3xl flex-col items-center px-6 text-center md:items-end md:text-right"
            >
              <span className="hud-mono text-[10px] uppercase tracking-[0.14em] text-[#a78bfa]">
                {deenseek.freqTag} · {deenseek.year}
              </span>
              <p className="mt-1.5 max-w-md text-sm text-[var(--ink-secondary)]">
                {deenseek.tagline}
              </p>
              <div className="hud-mono mt-3 flex flex-wrap items-center justify-end gap-4 text-[11px]">
                <a
                  href={deenseek.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-white transition hover:text-[#c4b5fd]"
                >
                  Explore project ↗
                </a>
                <a
                  href={deenseek.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--ink-secondary)] transition hover:text-white"
                >
                  Source code ↗
                </a>
                <button
                  type="button"
                  onClick={() => tuneTo("/work")}
                  className="text-[var(--ink-dim)] transition hover:text-white"
                >
                  Open in /work →
                </button>
              </div>
            </section>

            {/* DEPTH 4: Aura Landmark Metadata */}
            <section
              aria-label="Aura landmark"
              style={{
                opacity: auraAlpha,
                pointerEvents: auraAlpha > 0.25 ? "auto" : "none",
              }}
              className="absolute inset-x-0 bottom-[19vh] mx-auto flex max-w-xl flex-col items-center px-6 text-center"
            >
              <span className="hud-mono text-[10px] uppercase tracking-[0.14em] text-[#a78bfa]">
                {aura.freqTag} · {aura.year}
              </span>
              <p className="mt-1.5 max-w-md text-sm text-[var(--ink-secondary)]">
                {aura.tagline}
              </p>
              <div className="hud-mono mt-3 flex flex-wrap items-center justify-center gap-4 text-[11px]">
                <a
                  href={aura.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-white transition hover:text-[#c4b5fd]"
                >
                  Explore project ↗
                </a>
                <a
                  href={aura.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--ink-secondary)] transition hover:text-white"
                >
                  Source code ↗
                </a>
                <button
                  type="button"
                  onClick={() => tuneTo("/work")}
                  className="text-[var(--ink-dim)] transition hover:text-white"
                >
                  Open in /work →
                </button>
              </div>
            </section>

            {/* DEPTH 5: Closing Signals Landmark */}
            <section
              aria-label="Closing signals"
              style={{
                opacity: closingAlpha,
                pointerEvents: closingAlpha > 0.25 ? "auto" : "none",
              }}
              className="absolute inset-x-0 bottom-[18vh] mx-auto flex max-w-xl flex-col items-center px-6 text-center"
            >
              <p className="hud-mono text-xs text-[var(--ink-secondary)]">
                Signals go out on{" "}
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="text-white underline decoration-white/25 underline-offset-4 hover:decoration-[#8b7aff]"
                >
                  GitHub
                </a>
                {" · "}
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="text-white underline decoration-white/25 underline-offset-4 hover:decoration-[#8b7aff]"
                >
                  LinkedIn
                </a>
                {" · "}
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="text-white underline decoration-white/25 underline-offset-4 hover:decoration-[#8b7aff]"
                >
                  {PROFILE.email}
                </a>
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => tuneTo("/signal")}
                  className="hud-mono rounded-full border border-[#8b7aff]/60 bg-[#8b7aff]/15 px-4 py-2 text-xs text-white transition hover:bg-[#8b7aff]/30"
                >
                  Tune to /signal — start a conversation ↗
                </button>
                <button
                  type="button"
                  onClick={() => flyToHomeProgress(0)}
                  className="hud-mono rounded-full border border-white/15 px-3.5 py-2 text-xs text-[var(--ink-secondary)] transition hover:border-white/40 hover:text-white"
                >
                  back to surface ↑
                </button>
              </div>
            </section>
          </div>

          {/* RIGHT-EDGE MINIMAL DEPTH WAYPOINT RAIL */}
          <nav
            aria-label="Depth waypoints"
            className="fixed right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-3 sm:flex"
          >
            {HOME_WAYPOINTS.map((wp, idx) => {
              const isCurrent = idx === activeWaypointIdx;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => flyToHomeProgress(wp.progress)}
                  aria-label={`Fly to ${wp.label}`}
                  className="group flex items-center gap-2 py-0.5"
                >
                  <span
                    className={`hud-mono text-[9px] uppercase tracking-[0.12em] transition ${isCurrent
                      ? "text-white opacity-100"
                      : "text-[var(--ink-dim)] opacity-0 group-hover:opacity-100"
                      }`}
                  >
                    {wp.label}
                  </span>
                  <span
                    className={`block rounded-full transition-all ${isCurrent
                      ? "h-2 w-2 bg-[#a78bfa] shadow-[0_0_10px_rgba(139,122,255,0.9)]"
                      : "h-1.5 w-1.5 bg-white/25 group-hover:bg-white/70"
                      }`}
                  />
                </button>
              );
            })}
          </nav>
        </>
      )}
    </div>
  );
}
