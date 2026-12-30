"use client";

import { useState } from "react";
import { useRadio } from "@/components/RadioProvider";
import IssuerLogo from "@/components/IssuerLogo";
import {
  PROFILE,
  certificates,
  experience,
  projects,
  skills,
} from "@/lib/data";

export default function RecruiterDrawer() {
  const { quickViewOpen, setQuickViewOpen, tuneTo } = useRadio();
  const [copied, setCopied] = useState(false);

  if (!quickViewOpen) return null;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Recruiter Quick View"
      onClick={() => setQuickViewOpen(false)}
    >
      <div
        className="flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-white/12 bg-[#08080d]/95 p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="hud-mono text-[10px] uppercase tracking-[0.14em] text-[#a78bfa]">
              recruiter quick view · {PROFILE.coordinates}
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
              {PROFILE.name}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              {PROFILE.education} · {PROFILE.location}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setQuickViewOpen(false)}
            className="hud-mono shrink-0 whitespace-nowrap rounded border border-white/15 px-2.5 py-1 text-xs text-[var(--ink-secondary)] transition hover:border-white/40 hover:text-white"
          >
            close [esc]
          </button>
        </div>

        {/* Fast Action Bar */}
        <div className="mt-5 flex flex-wrap gap-2">
          <a
            href={PROFILE.resumeUrl}
            download
            className="hud-mono rounded border border-white bg-white px-3 py-1.5 font-medium text-[#050507] transition hover:bg-[#d8d0ff]"
          >
            Download Resume ↓
          </a>
          <button
            type="button"
            onClick={copyEmail}
            className="hud-mono rounded border border-white/18 px-3 py-1.5 text-white transition hover:border-[#8b7aff]"
          >
            {copied ? "Email copied ✓" : "Copy email"}
          </button>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="hud-mono rounded border border-white/18 px-3 py-1.5 text-[var(--ink-secondary)] transition hover:border-white/40 hover:text-white"
          >
            GitHub ↗
          </a>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            className="hud-mono rounded border border-white/18 px-3 py-1.5 text-[var(--ink-secondary)] transition hover:border-white/40 hover:text-white"
          >
            LinkedIn ↗
          </a>
          <button
            type="button"
            onClick={() => tuneTo("/signal")}
            className="hud-mono rounded border border-[#8b7aff]/45 bg-[#8b7aff]/12 px-3 py-1.5 text-[#d8d0ff] transition hover:bg-[#8b7aff]/25"
          >
            Send message ↗
          </button>
        </div>

        {/* Projects */}
        <section className="mt-8">
          <h3 className="hud-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-dim)]">
            Selected Projects ({projects.length})
          </h3>
          <div className="mt-3 space-y-3">
            {projects.map((p) => (
              <article
                key={p.slug}
                className="rounded-lg border border-white/10 bg-white/[0.02] p-4"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="text-base font-medium text-white">{p.name}</h4>
                  <span className="hud-mono text-[10px] text-[var(--ink-dim)]">
                    {p.year}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {p.description}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {p.tags.map((tag) => (
                      <span
                        key={tag}
                        className="hud-mono rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-[var(--ink-secondary)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="hud-mono flex gap-3 text-[11px]">
                    <a
                      href={p.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#c4b5fd] hover:text-white"
                    >
                      Live ↗
                    </a>
                    <a
                      href={p.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[var(--ink-secondary)] hover:text-white"
                    >
                      GitHub ↗
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Experience */}
        <section className="mt-8">
          <h3 className="hud-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-dim)]">
            Experience & Community
          </h3>
          <div className="mt-3 space-y-4">
            {experience.map((item) => (
              <div
                key={item.role}
                className="border-l border-white/12 pl-4"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="text-sm font-medium text-white">{item.role}</h4>
                  <span className="hud-mono text-[10px] text-[var(--ink-dim)]">
                    {item.dates}
                  </span>
                </div>
                <p className="hud-mono text-[10px] text-[#a78bfa]">
                  {item.company}
                </p>
                {item.summary && (
                  <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                    {item.summary}
                  </p>
                )}
                {item.stack && item.stack.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {item.stack.map((tech) => (
                      <span
                        key={tech}
                        className="hud-mono rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-[9px] text-[#d8d0ff]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {item.achievements.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Professional Certificates */}
        <section className="mt-8">
          <h3 className="hud-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-dim)]">
            Professional Certificates ({certificates.length})
          </h3>
          <div className="mt-3 space-y-2">
            {certificates.map((cert) => (
              <div
                key={cert.title}
                className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.02] px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
                    <IssuerLogo issuer={cert.issuer} size="sm" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-white">
                      {cert.title}
                    </p>
                    <p className="hud-mono mt-0.5 text-[10px] text-[var(--ink-secondary)]">
                      {cert.issuerFull}
                      {cert.credentialId ? ` · ID ${cert.credentialId}` : ""}
                    </p>
                  </div>
                </div>
                {cert.issued && (
                  <span className="hud-mono shrink-0 text-[10px] text-[var(--ink-dim)]">
                    {cert.issued}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Technical Toolkit */}
        <section className="mt-8 pb-4">
          <h3 className="hud-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-dim)]">
            Technical Toolkit ({skills.length})
          </h3>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {skills.map((s) => (
              <span
                key={s.name}
                className="hud-mono inline-flex items-center gap-1.5 rounded border border-white/10 bg-white/[0.02] px-2.5 py-1 text-[11px] text-[var(--ink-secondary)]"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                {s.name}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
