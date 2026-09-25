import Image from "next/image";

export default function Hero() {
  return <section id="home" className="hero section-container">
    <div className="hero-copy">
      <a href="#contact" className="availability"><span /> Available for internships ↗</a>
      <p className="eyebrow hero-hello">Hello there, I’m Muhaimin <span aria-hidden="true">✳</span></p>
      <h1>Thoughtful code.<br /><span className="gradient-text">Useful things.</span><br />A little curiosity.</h1>
      <p className="hero-description">A junior software developer from Malaysia, turning ideas into friendly digital experiences with React, Next.js, and a love for solving problems.</p>
      <div className="hero-actions"><a className="button-primary" href="#projects">Explore my work ↗</a><a className="button-secondary" href="/my-resume.pdf" download>Download résumé ↓</a></div>
      <div className="hero-note"><span className="little-line" /> Based in Malaysia · Building for the web</div>
    </div>
    <div className="portrait-composition">
      <span className="portrait-orbit" aria-hidden="true" />
      <div className="portrait-card"><div className="portrait-caption"><span>THE HUMAN BEHIND THE CODE</span><span aria-hidden="true">↗</span></div><div className="portrait-image"><Image src="/profile.jpeg" alt="Abdul Muhaimin" fill sizes="(max-width: 760px) 85vw, 420px" loading="eager" /></div><div className="portrait-footer"><div><strong>Abdul Muhaimin</strong><span>Developer. Explorer. Always learning.</span></div><span className="portrait-star" aria-hidden="true">✳</span></div></div>
      <div className="floating-note note-code"><span aria-hidden="true">&lt;/&gt;</span> Made with curiosity</div><div className="floating-note note-hello"><span aria-hidden="true">✦</span> Ideas → real experiences</div>
    </div>
    <div className="hero-bottom"><a href="#about">A little more about me ↓</a><span>CODE WITH PURPOSE. CREATE WITH CARE.</span></div>
  </section>;
}
