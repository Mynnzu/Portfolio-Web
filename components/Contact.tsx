"use client";
import { FormEvent, useState } from "react";
const EMAIL = "muhaiminnabdul@gmail.com";
export default function Contact() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [copyStatus, setCopyStatus] = useState("");
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;
    const form = event.currentTarget;
    setStatus("loading");
    try {
      const response = await fetch("https://formspree.io/f/mgopqqrk", { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Send failed");
      setStatus("success");
      form.reset();
    } catch { setStatus("error"); }
  }
  async function copyEmail() {
    try { await navigator.clipboard.writeText(EMAIL); setCopyStatus("Email copied!"); }
    catch { setCopyStatus("Couldn’t copy. You can use the email link above."); }
  }
  return <section id="contact" className="section-container portfolio-section"><div className="section-heading"><div><p className="eyebrow">03 / SAY HELLO</p><h2 className="section-title">Good things start<br />with <span>a conversation.</span></h2></div><p>Have an idea, an opportunity,<br />or just want to say hi? I’m all ears.</p></div><div className="grid gap-6 md:grid-cols-2"><div className="glass-card p-6"><span className="contact-spark" aria-hidden="true">✳</span><h3 className="mt-5 text-2xl font-semibold">Let’s make something useful.</h3><p className="mt-4 text-sm leading-7 text-[var(--text-muted)]">I’m open to internship opportunities and conversations about building thoughtful digital experiences.</p><a href={`mailto:${EMAIL}`} className="mt-7 inline-block break-all text-lg text-[var(--accent-primary)]">{EMAIL} ↗</a><div className="mt-4 flex flex-wrap items-center gap-3"><button type="button" onClick={copyEmail} className="button-secondary">Copy email</button><a href="https://github.com/mynnzu" target="_blank" rel="noreferrer" className="button-secondary">Find me on GitHub ↗</a></div><p role="status" className="mt-3 min-h-5 text-xs text-[var(--accent-primary)]">{copyStatus}</p><div className="contact-location">Based in Malaysia <span>Open to new possibilities ↗</span></div></div><form onSubmit={handleSubmit} className="glass-card p-6" aria-busy={status === "loading"}><div className="mb-5"><label htmlFor="contact-name" className="mb-2 block text-sm">Your name</label><input id="contact-name" name="name" autoComplete="name" required placeholder="What should I call you?" className="w-full border px-4 py-3 text-sm" /></div><div className="mb-5"><label htmlFor="contact-email" className="mb-2 block text-sm">Email address</label><input id="contact-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" className="w-full border px-4 py-3 text-sm" /></div><div className="mb-5"><label htmlFor="contact-message" className="mb-2 block text-sm">What’s on your mind?</label><textarea id="contact-message" name="message" required rows={4} placeholder="Tell me a little about your idea or opportunity…" className="w-full resize-y border px-4 py-3 text-sm" /></div><p role="status" className="mb-3 text-sm text-[var(--accent-primary)]">{status === "success" ? "Thanks for reaching out! Your message has been sent." : status === "error" ? "Your message couldn’t be sent. Please try again or email me directly." : ""}</p><button type="submit" disabled={status === "loading"} className="button-primary w-full disabled:cursor-wait disabled:opacity-60">{status === "loading" ? "Sending…" : "Send a little hello ↗"}</button></form></div></section>;
}
