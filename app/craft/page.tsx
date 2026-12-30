"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRadio } from "@/components/RadioProvider";
import ScrambleText from "@/components/ScrambleText";
import IssuerLogo from "@/components/IssuerLogo";
import {
  PROFILE,
  certificates,
  education,
  experience,
  skills,
  type CertificateItem,
  type SkillItem,
} from "@/lib/data";
import { radioAudio } from "@/lib/audio";

type SkillCategoryFilter = "All" | SkillItem["category"];
type CertIssuerFilter = "All" | CertificateItem["issuer"];

const SKILL_FILTERS: SkillCategoryFilter[] = [
  "All",
  "Frontend",
  "Backend & Data",
  "Cloud & Craft",
];

const CERT_FILTERS: CertIssuerFilter[] = [
  "All",
  "Google",
  "IBM",
  "Anthropic",
  "AWS",
];

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function CraftStationPage() {
  const { scrollTargetRef, craftRegistration, setCraftRegistration, tuneTo } =
    useRadio();
  const [openIdx, setOpenIdx] = useState<number>(0);
  const [certFilter, setCertFilter] = useState<CertIssuerFilter>("All");
  const [copiedCertId, setCopiedCertId] = useState<string | null>(null);
  const [skillFilter, setSkillFilter] = useState<SkillCategoryFilter>("All");
  const [activeSkill, setActiveSkill] = useState<SkillItem>(skills[1]); // Next.js default

  const stageRef = useRef<HTMLElement | null>(null);
  const sliderBoxRef = useRef<HTMLDivElement | null>(null);
  const journeyRef = useRef<HTMLDivElement | null>(null);
  const lastPctRef = useRef<number>(-1);

  useEffect(() => {
    let rafId = 0;

    const syncScroll = () => {
      rafId = 0;
      const stage = stageRef.current;
      if (!stage) return;

      // Measure scroll purely against Phase 1's sticky runway so accordion
      // height changes below NEVER shift or jitter the particle transition.
      const stageSpan = Math.max(stage.offsetHeight - window.innerHeight, 1);
      const stageProgress = Math.max(0, Math.min(1.25, window.scrollY / stageSpan));

      // Drive WebGL directly via ref (0 React re-renders per pixel)
      scrollTargetRef.current = stageProgress;

      // Smoothly crossfade the Phase 1 slider bar out (0.74 -> 0.96)
      // and glide the Phase 2 Journey header in (0.78 -> 1.02) via direct GPU transforms
      const sliderExit = smoothstep(0.74, 0.96, stageProgress);
      if (sliderBoxRef.current) {
        sliderBoxRef.current.style.opacity = String(1 - sliderExit);
        sliderBoxRef.current.style.transform = `translate3d(0, ${-sliderExit * 22}px, 0)`;
        sliderBoxRef.current.style.pointerEvents =
          sliderExit > 0.7 ? "none" : "auto";
      }

      if (journeyRef.current) {
        const reveal = smoothstep(0.76, 1.04, stageProgress);
        journeyRef.current.style.opacity = String(0.18 + reveal * 0.82);
        journeyRef.current.style.transform = `translate3d(0, ${(1 - reveal) * 28}px, 0)`;
      }

      // Update React registration state ONLY when the integer percentage changes
      const reg = Math.min(1, stageProgress / 0.62);
      const nextPct = Math.round(reg * 100);
      if (nextPct !== lastPctRef.current) {
        lastPctRef.current = nextPct;
        setCraftRegistration(nextPct / 100);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncScroll);
      }
    };

    syncScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [scrollTargetRef, setCraftRegistration]);

  const handleScrub = (val: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const stageSpan = Math.max(stage.offsetHeight - window.innerHeight, 1);
    window.scrollTo({
      top: val * 0.62 * stageSpan,
      behavior: "instant" as ScrollBehavior,
    });
  };

  const scrollToJourney = () => {
    radioAudio.playTick(1120);
    const stage = stageRef.current;
    if (!stage) {
      journeyRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    // Land right below the fixed top HUD where the particle quote has dissolved to 0%
    const targetY = Math.max(stage.offsetHeight - 110, 0);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const visibleCerts = useMemo(() => {
    if (certFilter === "All") return certificates;
    return certificates.filter((c) => c.issuer === certFilter);
  }, [certFilter]);

  const copyCredentialId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedCertId(id);
      radioAudio.playTick(1360);
      window.setTimeout(() => {
        setCopiedCertId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Clipboard may be blocked in non-secure contexts
    }
  };

  const visibleSkills = useMemo(() => {
    if (skillFilter === "All") return skills;
    return skills.filter((s) => s.category === skillFilter);
  }, [skillFilter]);

  const registeredPct = Math.round(craftRegistration * 100);

  return (
    <div className="relative w-full">
      {/* PHASE 1: Dedicated Sticky Runway (svh for iOS/Android address-bar stability) */}
      <section
        ref={stageRef}
        aria-label="Grid registration philosophy"
        className="relative h-[200svh] w-full sm:h-[230vh]"
      >
        <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-end px-5 pb-20 text-center sm:px-6">
          <p className="sr-only">
            Build systems that feel effortless; every detail is a signal.
          </p>

          <div
            ref={sliderBoxRef}
            className="w-full max-w-md rounded-xl border border-white/10 bg-[#08080f]/88 px-5 py-4 will-change-transform"
          >
            <div className="hud-mono mb-2 flex items-center justify-between text-[10px]">
              <span className="text-[var(--ink-secondary)]">
                grid registration
              </span>
              <span className="text-[#c4b5fd]">{registeredPct}%</span>
            </div>

            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={craftRegistration}
              aria-label="Scrub particle grid registration"
              onChange={(e) => handleScrub(parseFloat(e.target.value))}
              className="telemetry-slider w-full"
            />

            <div className="hud-mono mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px]">
              <span className="text-[var(--ink-dim)]">
                {registeredPct >= 98
                  ? "grid locked · keep scrolling ↓"
                  : "scroll or drag to align"}
              </span>
              <button
                type="button"
                onClick={scrollToJourney}
                className="text-white transition hover:text-[#c4b5fd]"
              >
                journey &amp; toolkit ↓
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* PHASE 2: Clean Starfield Backdrop — Education, Experience Timeline & Interactive Stack */}
      <div
        ref={journeyRef}
        className="relative z-10 mx-auto max-w-5xl scroll-mt-24 px-6 pb-36 pt-8 will-change-transform sm:px-10"
      >
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
          <div>
            <p className="hud-mono text-[10px] uppercase tracking-[0.16em] text-[#a78bfa]">
              station 02 · journey &amp; craft
            </p>
            <h1 className="chroma-glow mt-2 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-5xl">
              Learning by building.
            </h1>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[var(--ink-secondary)]">
            Combining formal software engineering training with hands-on
            freelance delivery, community events, and modern full-stack tools.
          </p>
        </div>

        {/* Education Telemetry Cards */}
        <section aria-label="Education" className="mt-10">
          <h2 className="hud-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-dim)]">
            Academic foundation
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {education.map((edu) => (
              <div
                key={edu.institution}
                className="rounded-xl border border-white/10 bg-[#08080f]/92 p-5"
              >
                <div className="hud-mono flex items-center justify-between gap-2 text-[10px]">
                  <span className="text-[#a78bfa]">{edu.period}</span>
                  <span className="rounded border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 text-emerald-300">
                    {edu.metric}
                  </span>
                </div>
                <h3 className="mt-2.5 text-base font-semibold text-white">
                  {edu.program}
                </h3>
                <p className="hud-mono mt-1 text-[11px] text-[var(--ink-secondary)]">
                  {edu.institution}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Precision Experience Timeline */}
        <section aria-label="Experience and involvement" className="mt-14">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="hud-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-dim)]">
              Experience &amp; community milestones
            </h2>
            <span className="hud-mono text-[10px] text-[var(--ink-dim)]">
              0{experience.length} logs
            </span>
          </div>

          <div className="relative mt-4 space-y-3 border-l border-white/12 pl-5 sm:pl-7">
            {experience.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.role}
                  className={`relative rounded-xl border transition-colors duration-200 ${
                    isOpen
                      ? "border-[#8b7aff]/45 bg-[#0b0b14]/95 shadow-[0_0_24px_rgba(139,122,255,0.09)]"
                      : "border-white/10 bg-[#08080e]/90 hover:border-white/25"
                  }`}
                >
                  {/* Timeline node dot on left rail */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[25px] top-6 h-2.5 w-2.5 rounded-full border transition-colors duration-200 sm:-left-[33px] ${
                      isOpen
                        ? "border-[#a78bfa] bg-[#8b7aff] shadow-[0_0_10px_#8b7aff]"
                        : "border-white/30 bg-[#050507]"
                    }`}
                  />

                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      setOpenIdx(isOpen ? -1 : idx);
                      radioAudio.playTick(isOpen ? 860 : 1220);
                    }}
                    className="flex w-full items-start justify-between gap-4 p-5 text-left sm:items-center"
                  >
                    <div className="flex items-start gap-4 sm:items-center">
                      <span className="hud-mono pt-1 text-[11px] text-[#a78bfa] sm:pt-0">
                        0{idx + 1}
                      </span>
                      <div>
                        <span className="block text-lg font-semibold tracking-[-0.02em] text-white">
                          {item.role}
                        </span>
                        <div className="hud-mono mt-1 flex flex-wrap items-center gap-2 text-[10px] text-[var(--ink-secondary)]">
                          <span>{item.company}</span>
                          <span className="text-[var(--ink-dim)]">·</span>
                          <span className="text-[#c4b5fd]">{item.tag}</span>
                          <span className="text-[var(--ink-dim)]">·</span>
                          <span className="text-[var(--ink-dim)]">
                            {item.dates}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`hud-mono flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 text-xs transition-transform duration-200 ${
                        isOpen
                          ? "rotate-45 border-[#8b7aff] text-[#c4b5fd]"
                          : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      +
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-white/10 px-5 pb-5 pt-4 sm:pl-14">
                      {item.summary && (
                        <p className="mb-4 text-sm leading-7 text-white/85">
                          {item.summary}
                        </p>
                      )}

                      {item.stack && item.stack.length > 0 && (
                        <div className="mb-4 flex flex-wrap gap-1.5">
                          {item.stack.map((tech) => (
                            <span
                              key={tech}
                              className="hud-mono rounded-md border border-[#8b7aff]/30 bg-[#8b7aff]/[0.08] px-2.5 py-0.5 text-[10px] text-[#d8d0ff]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      <ul className="space-y-2.5 text-sm leading-7 text-[var(--ink-secondary)]">
                        {item.achievements.map((ach) => (
                          <li key={ach} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[#a78bfa]"
                            />
                            <span>{ach}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Professional Certificates & Credentials */}
        <section
          aria-label="Professional certificates"
          className="mt-16"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-end">
            <div>
              <p className="hud-mono text-[10px] uppercase tracking-[0.16em] text-[#a78bfa]">
                verified credentials · {String(certificates.length).padStart(2, "0")} total
              </p>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
                Professional certificates.
              </h2>
            </div>

            <div
              className="hud-mono flex flex-wrap gap-1.5"
              role="group"
              aria-label="Filter certificates by issuer"
            >
              {CERT_FILTERS.map((issuer) => {
                const count =
                  issuer === "All"
                    ? certificates.length
                    : certificates.filter((c) => c.issuer === issuer).length;
                return (
                  <button
                    key={issuer}
                    type="button"
                    aria-pressed={certFilter === issuer}
                    onClick={() => {
                      setCertFilter(issuer);
                      radioAudio.playTick(1080);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] transition ${
                      certFilter === issuer
                        ? "border-[#8b7aff] bg-[#8b7aff]/18 text-white shadow-[0_0_16px_rgba(139,122,255,0.2)]"
                        : "border-white/12 bg-white/[0.02] text-[var(--ink-secondary)] hover:border-white/30 hover:text-white"
                    }`}
                  >
                    {issuer !== "All" && (
                      <IssuerLogo issuer={issuer} size="sm" />
                    )}
                    <span>
                      {issuer} ({String(count).padStart(2, "0")})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {visibleCerts.map((cert) => (
              <article
                key={cert.title}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#08080f]/94 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25"
              >
                {/* Subtle brand-tinted top accent line & radial ambient corner glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-75"
                  style={{
                    background: `linear-gradient(90deg, ${cert.accentColor}, rgba(255,255,255,0.06) 65%, transparent)`,
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-8 -top-8 h-28 w-28 rounded-full opacity-[0.07] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.14]"
                  style={{ backgroundColor: cert.accentColor }}
                />

                <div className="relative">
                  {/* Top Row: Framed Issuer Logo Tile + Issuer Info + Date Pill */}
                  <div className="flex items-start gap-3.5">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04]"
                      style={{
                        boxShadow: `inset 0 0 18px ${cert.accentColor}18`,
                      }}
                    >
                      <IssuerLogo issuer={cert.issuer} size="md" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="hud-mono truncate text-[10px] font-medium text-[var(--ink-secondary)]">
                          {cert.issuerFull}
                        </span>
                        <span className="hud-mono shrink-0 rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[9px] text-[var(--ink-dim)]">
                          {cert.issued ?? "Verified"}
                        </span>
                      </div>

                      <h3 className="mt-1 text-[15px] font-semibold leading-snug tracking-[-0.015em] text-white">
                        {cert.title}
                      </h3>
                    </div>
                  </div>

                  {/* Concise Focus Summary */}
                  <p className="mt-3.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {cert.summary}
                  </p>
                </div>

                {/* Footer Row: Domain Tag + Credential Copy / Verify */}
                <div className="hud-mono relative mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 text-[10px]">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.025] px-2 py-0.5 text-[9px] text-[#c4b5fd]">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: cert.accentColor }}
                    />
                    {cert.domain}
                  </span>

                  <div className="flex items-center gap-3">
                    {cert.credentialId && (
                      <button
                        type="button"
                        onClick={() => copyCredentialId(cert.credentialId!)}
                        title="Click to copy credential ID"
                        className="rounded border border-white/10 bg-white/[0.02] px-2 py-0.5 text-[9px] text-[var(--ink-secondary)] transition hover:border-[#8b7aff]/60 hover:text-white"
                      >
                        {copiedCertId === cert.credentialId
                          ? "Copied ✓"
                          : `ID ${cert.credentialId}`}
                      </button>
                    )}
                    <a
                      href={`${PROFILE.linkedin}/details/certifications/`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-white/80 transition hover:text-[#c4b5fd]"
                    >
                      Verify ↗
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="hud-mono mt-4 flex justify-end text-[10px]">
            <a
              href={`${PROFILE.linkedin}/details/certifications/`}
              target="_blank"
              rel="noreferrer"
              className="text-[var(--ink-secondary)] transition hover:text-white"
            >
              View all credentials on LinkedIn ↗
            </a>
          </div>
        </section>

        {/* Interactive Technical Constellation */}
        <section aria-label="Technical toolkit" className="mt-16">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-end">
            <div>
              <p className="hud-mono text-[10px] uppercase tracking-[0.16em] text-[#a78bfa]">
                technical constellation
              </p>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
                {skills.length} everyday tools.
              </h2>
            </div>

            <div
              className="hud-mono flex flex-wrap gap-1.5"
              role="group"
              aria-label="Filter skills by category"
            >
              {SKILL_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={skillFilter === cat}
                  onClick={() => {
                    setSkillFilter(cat);
                    radioAudio.playTick(1040);
                  }}
                  className={`rounded-full border px-3 py-1 text-[10px] transition ${
                    skillFilter === cat
                      ? "border-[#8b7aff] bg-[#8b7aff]/18 text-white"
                      : "border-white/12 bg-white/[0.02] text-[var(--ink-secondary)] hover:border-white/30 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Live Hover / Click Signal Readout */}
          <div className="mt-5 flex flex-col justify-between gap-2 rounded-xl border border-[#8b7aff]/30 bg-[#0b0b14]/95 px-5 py-3.5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: activeSkill.color,
                  boxShadow: `0 0 12px ${activeSkill.color}`,
                }}
              />
              <ScrambleText
                text={activeSkill.name}
                className="hud-mono text-xs font-medium text-white"
              />
              <span className="hud-mono text-[10px] text-[var(--ink-dim)]">
                {"//"} {activeSkill.category}
              </span>
            </div>
            <p className="text-xs text-[var(--ink-secondary)] sm:text-right">
              {activeSkill.note}
            </p>
          </div>

          {/* Interactive Tool Matrix */}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {visibleSkills.map((skill) => {
              const isSelected = activeSkill.name === skill.name;
              return (
                <button
                  key={skill.name}
                  type="button"
                  onMouseEnter={() => {
                    setActiveSkill(skill);
                    radioAudio.playTick(1350);
                  }}
                  onFocus={() => setActiveSkill(skill)}
                  onClick={() => {
                    setActiveSkill(skill);
                    radioAudio.playTick(1350);
                  }}
                  className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors duration-200 ${
                    isSelected
                      ? "border-[#8b7aff]/65 bg-[#0e0e18]/95 text-white shadow-[0_0_20px_rgba(139,122,255,0.14)]"
                      : "border-white/10 bg-[#08080e]/90 text-[var(--ink-secondary)] hover:border-white/25 hover:text-white"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: skill.color }}
                    />
                    <span className="hud-mono text-[9px] text-[var(--ink-dim)]">
                      {skill.category.split(" ")[0]}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-white">
                    {skill.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Next Station CTA */}
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            <span className="hud-mono text-[11px] text-[var(--ink-dim)]">
              always learning · always shipping
            </span>
            <div className="hud-mono flex items-center gap-4 text-[11px]">
              <button
                type="button"
                onClick={() => tuneTo("/work")}
                className="text-[var(--ink-secondary)] transition hover:text-white"
              >
                ← inspect /work
              </button>
              <button
                type="button"
                onClick={() => tuneTo("/signal")}
                className="text-[#c4b5fd] transition hover:text-white"
              >
                send a signal ↗
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
