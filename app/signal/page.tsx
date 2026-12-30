"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRadio } from "@/components/RadioProvider";
import { PROFILE, SIGNAL_PLACEHOLDERS } from "@/lib/data";
import { radioAudio } from "@/lib/audio";

export default function SignalStationPage() {
  const { triggerTransmitPulse } = useRadio();

  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [copied, setCopied] = useState(false);

  // Rotate atmospheric placeholder prompts
  useEffect(() => {
    const id = window.setInterval(() => {
      setPlaceholderIdx((i) => (i + 1) % SIGNAL_PLACEHOLDERS.length);
    }, 3800);
    return () => window.clearInterval(id);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;

    const form = event.currentTarget;
    setStatus("loading");

    try {
      const response = await fetch(PROFILE.formspreeUrl, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Transmission failed");
      setStatus("success");
      setMessage("");
      setName("");
      setEmail("");
      triggerTransmitPulse();
    } catch {
      setStatus("error");
    }
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      radioAudio.playTick(1340);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[100svh] w-full max-w-2xl flex-col items-center justify-center px-5 pb-28 pt-28 text-center sm:px-6 sm:pt-36">
      <p className="hud-mono text-[10px] uppercase tracking-[0.18em] text-[#a78bfa]">
        tx 1720.530 mhz · open channel
      </p>

      <h1 className="chroma-glow mt-3 text-4xl font-semibold tracking-[-0.04em] text-white sm:text-6xl">
        What should we build?
      </h1>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]">
        Open to software engineering opportunities, freelance collaborations,
        and thoughtful conversations.
      </p>

      {/* Ultra-minimal bottom-bordered conversational transmission form */}
      <form
        onSubmit={handleSubmit}
        aria-busy={status === "loading"}
        className="mt-10 w-full text-left"
      >
        {/* Formspree honeypot */}
        <input
          type="text"
          name="_gotcha"
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />

        {/* Primary conversational prompt */}
        <div className="group border-b border-white/20 pb-1 transition-colors duration-200 focus-within:border-[#8b7aff] focus-within:shadow-[0_1px_0_0_rgba(139,122,255,0.65)]">
          <label
            htmlFor="signal-message"
            className="hud-mono mb-1.5 block text-[10px] uppercase tracking-[0.12em] text-[var(--ink-dim)] transition-colors group-focus-within:text-[#c4b5fd]"
          >
            Your message
          </label>
          <div className="relative">
            {!message && (
              <span
                aria-hidden="true"
                className="shimmer-placeholder pointer-events-none absolute inset-x-0 top-1.5 truncate text-base leading-7 sm:text-lg"
              >
                {SIGNAL_PLACEHOLDERS[placeholderIdx]}
              </span>
            )}
            <textarea
              id="signal-message"
              name="message"
              required
              rows={2}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (status !== "idle") setStatus("idle");
              }}
              className="signal-input block w-full resize-none bg-transparent py-1.5 text-base leading-7 text-white sm:text-lg"
            />
          </div>
        </div>

        {/* Minimal identity row */}
        <div className="mt-7 grid gap-6 sm:grid-cols-2">
          <div className="group border-b border-white/15 pb-1 transition-colors duration-200 focus-within:border-[#8b7aff] focus-within:shadow-[0_1px_0_0_rgba(139,122,255,0.65)]">
            <label
              htmlFor="signal-name"
              className="hud-mono mb-1.5 block text-[10px] uppercase tracking-[0.12em] text-[var(--ink-dim)] transition-colors group-focus-within:text-[#c4b5fd]"
            >
              Your name
            </label>
            <input
              id="signal-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Abdul / Recruiter / Founder"
              className="signal-input block w-full bg-transparent py-1.5 text-sm leading-6 text-white placeholder:text-white/25"
            />
          </div>

          <div className="group border-b border-white/15 pb-1 transition-colors duration-200 focus-within:border-[#8b7aff] focus-within:shadow-[0_1px_0_0_rgba(139,122,255,0.65)]">
            <label
              htmlFor="signal-email"
              className="hud-mono mb-1.5 block text-[10px] uppercase tracking-[0.12em] text-[var(--ink-dim)] transition-colors group-focus-within:text-[#c4b5fd]"
            >
              Return frequency (email)
            </label>
            <input
              id="signal-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="signal-input block w-full bg-transparent py-1.5 text-sm leading-6 text-white placeholder:text-white/25"
            />
          </div>
        </div>

        {/* Status + Submit */}
        <div className="mt-7 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p
            role="status"
            className={`hud-mono min-h-[18px] text-[11px] ${
              status === "error"
                ? "text-[var(--accent-error)]"
                : status === "success"
                  ? "text-emerald-300"
                  : "text-[var(--ink-dim)]"
            }`}
          >
            {status === "success"
              ? "signal transmitted ✓ — I'll respond shortly."
              : status === "error"
                ? "transmission failed — please retry or email me directly."
                : status === "loading"
                  ? "encoding & transmitting..."
                  : "routed directly to muhaiminnabdul@gmail.com"}
          </p>

          <button
            type="submit"
            disabled={status === "loading"}
            className="hud-mono rounded-full border border-white bg-white px-5 py-2.5 text-xs font-medium text-[#050507] transition hover:bg-[#d8d0ff] disabled:cursor-wait disabled:opacity-60"
          >
            {status === "loading" ? "Transmitting..." : "Transmit signal ↗"}
          </button>
        </div>
      </form>

      {/* Direct Channels Strip */}
      <div className="hud-mono mt-12 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-white/10 pt-6 text-[11px] text-[var(--ink-secondary)]">
        <button
          type="button"
          onClick={copyEmail}
          className="transition hover:text-white"
        >
          {copied ? "email copied ✓" : PROFILE.email}
        </button>
        <span className="text-[var(--ink-dim)]">·</span>
        <a
          href={PROFILE.linkedin}
          target="_blank"
          rel="noreferrer"
          className="transition hover:text-white"
        >
          LinkedIn ↗
        </a>
        <span className="text-[var(--ink-dim)]">·</span>
        <a
          href={PROFILE.github}
          target="_blank"
          rel="noreferrer"
          className="transition hover:text-white"
        >
          GitHub ↗
        </a>
        <span className="text-[var(--ink-dim)]">·</span>
        <a
          href={PROFILE.resumeUrl}
          download
          className="text-[#c4b5fd] transition hover:text-white"
        >
          Résumé PDF ↓
        </a>
      </div>
    </div>
  );
}
