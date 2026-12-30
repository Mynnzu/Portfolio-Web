"use client";

import { useEffect, useMemo, useState } from "react";
import { useRadio } from "@/components/RadioProvider";
import ScrambleText from "@/components/ScrambleText";
import ProjectSchematic from "@/components/ProjectSchematics";
import { projects } from "@/lib/data";
import { radioAudio } from "@/lib/audio";

type CategoryFilter = "all" | "web" | "ai";

export default function WorkStationPage() {
  const { setActiveWorkIndex, tuneFlashRef, tuneTo } = useRadio();
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [selectedSlug, setSelectedSlug] = useState(projects[0].slug);

  const visibleProjects = useMemo(() => {
    if (filter === "all") return projects;
    return projects.filter((p) => p.category === filter);
  }, [filter]);

  const activeProject =
    visibleProjects.find((p) => p.slug === selectedSlug) ?? visibleProjects[0];

  const handleSelect = (slug: string) => {
    setSelectedSlug(slug);
    const globalIdx = projects.findIndex((p) => p.slug === slug);
    setActiveWorkIndex(Math.max(0, globalIdx));
    tuneFlashRef.current = 0.55;
    radioAudio.playTick(1180);
  };

  const handleFilter = (next: CategoryFilter) => {
    setFilter(next);
    radioAudio.playTick(960);
    const nextList =
      next === "all" ? projects : projects.filter((p) => p.category === next);
    if (
      nextList.length > 0 &&
      !nextList.some((p) => p.slug === selectedSlug)
    ) {
      setSelectedSlug(nextList[0].slug);
      setActiveWorkIndex(
        Math.max(
          0,
          projects.findIndex((p) => p.slug === nextList[0].slug)
        )
      );
    }
  };

  // Up / Down arrow keyboard navigation across projects on /work
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA")
      ) {
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const curIdx = visibleProjects.findIndex(
          (p) => p.slug === activeProject.slug
        );
        const delta = e.key === "ArrowDown" ? 1 : -1;
        const next =
          visibleProjects[
            (curIdx + delta + visibleProjects.length) % visibleProjects.length
          ];
        if (next) {
          setSelectedSlug(next.slug);
          setActiveWorkIndex(
            Math.max(
              0,
              projects.findIndex((p) => p.slug === next.slug)
            )
          );
          tuneFlashRef.current = 0.45;
          radioAudio.playTick(1180);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProject.slug, setActiveWorkIndex, tuneFlashRef, visibleProjects]);

  return (
    <div className="mx-auto flex min-h-[100svh] w-full max-w-5xl flex-col justify-center px-5 pb-28 pt-28 sm:px-10 sm:pt-36">
      {/* Header & Category Filter */}
      <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-6 md:flex-row md:items-end">
        <div>
          <p className="hud-mono text-[10px] uppercase tracking-[0.16em] text-[#a78bfa]">
            station 01 · selected transmissions
          </p>
          <h1 className="chroma-glow mt-2 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-5xl">
            Ideas locked into code.
          </h1>
        </div>

        <div
          className="hud-mono flex flex-wrap gap-2"
          role="group"
          aria-label="Filter projects"
        >
          {(
            [
              ["all", `All (${String(projects.length).padStart(2, "0")})`],
              [
                "web",
                `Web apps (${String(
                  projects.filter((p) => p.category === "web").length
                ).padStart(2, "0")})`,
              ],
              [
                "ai",
                `AI systems (${String(
                  projects.filter((p) => p.category === "ai").length
                ).padStart(2, "0")})`,
              ],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => handleFilter(id)}
              className={`rounded-full border px-3.5 py-1.5 text-[11px] transition ${
                filter === id
                  ? "border-[#8b7aff] bg-[#8b7aff]/18 text-white shadow-[0_0_16px_rgba(139,122,255,0.22)]"
                  : "border-white/12 bg-white/[0.02] text-[var(--ink-secondary)] hover:border-white/35 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" role="status">
        Showing {visibleProjects.length}{" "}
        {visibleProjects.length === 1 ? "project" : "projects"}
      </p>

      {/* Spatial Split Inspector */}
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[270px_1fr] lg:gap-10">
        {/* Left Signal Selector Rail */}
        <div className="flex flex-col gap-2.5">
          {visibleProjects.map((project, idx) => {
            const isSelected = project.slug === activeProject.slug;
            return (
              <button
                key={project.slug}
                type="button"
                onClick={() => handleSelect(project.slug)}
                className={`group relative overflow-hidden rounded-xl border p-4 text-left transition-colors duration-200 ${
                  isSelected
                    ? "border-[#8b7aff]/60 bg-[#0d0d16]/95 text-white shadow-[0_0_24px_rgba(139,122,255,0.12)]"
                    : "border-white/10 bg-[#07070c]/90 text-[var(--ink-secondary)] hover:border-white/25 hover:text-white"
                }`}
              >
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-3 left-0 w-0.5 rounded-r bg-[#8b7aff] shadow-[0_0_10px_#8b7aff]"
                  />
                )}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="hud-mono block text-[10px] text-[var(--ink-dim)]">
                      0{idx + 1} · {project.freqTag}
                    </span>
                    <span className="mt-1 block text-xl font-semibold tracking-[-0.025em]">
                      {project.name}
                    </span>
                    <span className="hud-mono mt-1 block text-[10px] text-[var(--ink-secondary)]">
                      {project.status}
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`hud-mono mt-0.5 text-sm transition ${
                      isSelected
                        ? "text-[#a78bfa] drop-shadow-[0_0_10px_rgba(139,122,255,0.9)]"
                        : "text-[var(--ink-dim)] group-hover:text-white"
                    }`}
                  >
                    {isSelected ? "♦" : "◇"}
                  </span>
                </div>
              </button>
            );
          })}

          <p className="hud-mono hidden px-1 pt-2 text-[10px] text-[var(--ink-dim)] lg:block">
            tip: press [↑] [↓] to step through builds
          </p>
        </div>

        {/* Right Active Transmission Console */}
        <article
          key={activeProject.slug}
          className="overflow-hidden rounded-2xl border border-white/12 bg-[#08080e]/94"
        >
          {/* Interactive Project Mini-Studio Schematic */}
          <ProjectSchematic slug={activeProject.slug} />

          {/* Detailed Build Readout */}
          <div className="p-6 sm:p-8">
            <div className="hud-mono flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--ink-dim)]">
              <ScrambleText
                text={activeProject.freqTag}
                className="text-[#a78bfa]"
              />
              <span>·</span>
              <span className="text-white/80">{activeProject.role}</span>
              <span>·</span>
              <span>{activeProject.year}</span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="chroma-glow text-3xl font-semibold tracking-[-0.035em] text-white sm:text-4xl">
                {activeProject.name}
              </h2>
              <span className="hud-mono rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-0.5 text-[10px] text-[var(--ink-secondary)]">
                {activeProject.status}
              </span>
            </div>

            <p className="mt-3 text-base font-medium leading-relaxed text-white/90">
              {activeProject.tagline}
            </p>

            <p className="mt-2.5 text-sm leading-7 text-[var(--ink-secondary)]">
              {activeProject.description}
            </p>

            {/* Engineering Highlights */}
            <div className="mt-5 border-t border-white/10 pt-5">
              <h3 className="hud-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-dim)]">
                Key highlights
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                {activeProject.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8b7aff]"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Stack Tags */}
            <div className="mt-6 flex flex-wrap gap-2">
              {activeProject.tags.map((tag) => (
                <span
                  key={tag}
                  className="hud-mono rounded border border-white/12 bg-white/[0.03] px-2.5 py-1 text-[10px] text-white/80"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
              <a
                href={activeProject.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="hud-mono rounded-full border border-white bg-white px-4 py-2 text-xs font-medium text-[#050507] transition hover:bg-[#d8d0ff]"
              >
                Explore live project ↗
              </a>
              <a
                href={activeProject.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="hud-mono rounded-full border border-white/18 px-4 py-2 text-xs text-white transition hover:border-[#8b7aff]"
              >
                View source on GitHub ↗
              </a>
              <button
                type="button"
                onClick={() => tuneTo("/signal")}
                className="hud-mono ml-auto text-[11px] text-[var(--ink-secondary)] transition hover:text-white"
              >
                ask about this build →
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
