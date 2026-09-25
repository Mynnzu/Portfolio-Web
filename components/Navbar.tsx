"use client";
import { useEffect, useState } from "react";
import { navItems } from "@/lib/data";
export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState("#home");
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) setActive(`#${entry.target.id}`);
    }, { rootMargin: "-15% 0px -60% 0px" });
    document.querySelectorAll("main section[id]").forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") { setIsOpen(false); document.getElementById("menu-toggle")?.focus(); } };
    if (isOpen) window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [isOpen]);
  return <header className="site-header"><nav className="section-container nav-inner" aria-label="Main navigation"><a href="#home" className="brand" onClick={() => setIsOpen(false)} aria-label="Muhaimin, home">m<span>✳</span></a><div id="main-navigation" className={`nav-links ${isOpen ? "is-open" : ""}`}>{navItems.map(item => <a key={item.href} href={item.href} aria-current={active === item.href ? "location" : undefined} onClick={() => setIsOpen(false)}>{item.label}</a>)}</div><a href="#contact" className="nav-contact">Let’s talk ↗</a><button id="menu-toggle" className="menu-toggle" aria-label={isOpen ? "Close menu" : "Open menu"} aria-expanded={isOpen} aria-controls="main-navigation" onClick={() => setIsOpen(!isOpen)}>{isOpen ? "✕" : "☰"}</button></nav></header>;
}
