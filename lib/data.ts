export type StationId = "home" | "work" | "craft" | "malaysia" | "signal";

export type Station = {
  id: StationId;
  path: string;
  label: string;
  stationName: string;
  freq: string;
  hint: string;
};

export type SkillItem = {
  name: string;
  category: "Frontend" | "Backend & Data" | "Cloud & Craft";
  color: string;
  note: string;
};

export type Project = {
  slug: string;
  name: string;
  category: "web" | "ai";
  freqTag: string;
  status: string;
  year: string;
  role: string;
  tagline: string;
  description: string;
  highlights: string[];
  tags: string[];
  githubUrl: string;
  liveUrl: string;
  accentHex: string;
};

export type ExperienceItem = {
  company: string;
  role: string;
  dates: string;
  tag: string;
  summary?: string;
  stack?: string[];
  achievements: string[];
};

export type EducationItem = {
  institution: string;
  program: string;
  period: string;
  metric: string;
};

export type CertificateItem = {
  title: string;
  issuer: "Google" | "IBM" | "Anthropic" | "AWS";
  issuerFull: string;
  issued?: string;
  credentialId?: string;
  domain: string;
  summary: string;
  accentColor: string;
};

export const PROFILE = {
  brand: "muhaimin.dev",
  shortName: "muhaimin",
  name: "Abdul Muhaimin",
  email: "muhaiminnabdul@gmail.com",
  github: "https://github.com/mynnzu",
  linkedin: "https://www.linkedin.com/in/abdul-muhaimin-253b893b4",
  resumeUrl: "/my-resume.pdf",
  location: "Kuala Lumpur, Malaysia",
  coordinates: "3.14° n · 101.69° e",
  education: "B.IT (Hons.) Software Engineering · UniKL MIIT",
  formspreeUrl: "https://formspree.io/f/mgopqqrk",
  roles: [
    "Junior Software Developer",
    "Full-Stack Builder",
    "AI Systems Explorer",
  ] as const,
} as const;

export const STATIONS: Station[] = [
  {
    id: "home",
    path: "/",
    label: "Home",
    stationName: "hydrogen line",
    freq: "1420.406",
    hint: "[←] [→] to tune between frequencies · scroll to travel",
  },
  {
    id: "work",
    path: "/work",
    label: "Work",
    stationName: "work",
    freq: "1612.231",
    hint: "[↑] [↓] to switch builds · [←] [→] to tune stations",
  },
  {
    id: "craft",
    path: "/craft",
    label: "Craft",
    stationName: "craft",
    freq: "1665.402",
    hint: "Scroll to set the grid. Scroll back to break it.",
  },
  {
    id: "malaysia",
    path: "/malaysia",
    label: "Malaysia",
    stationName: "kuala lumpur",
    freq: "1667.359",
    hint: "Scroll to descend from orbit to Kuala Lumpur.",
  },
  {
    id: "signal",
    path: "/signal",
    label: "Signal",
    stationName: "signal",
    freq: "1720.530",
    hint: "Describe what we should build · [esc] to return home",
  },
];

export const NAV_STATIONS = STATIONS.filter((s) => s.id !== "home");

export function getStationByPath(pathname: string): Station {
  const normalized = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  return STATIONS.find((s) => s.path === normalized) ?? STATIONS[0];
}

export const HOME_WAYPOINTS = [
  { id: "intro", label: "Intro", progress: 0.0 },
  { id: "about", label: "About", progress: 0.19 },
  { id: "cutimate", label: "Cutimate", progress: 0.38 },
  { id: "deenseek", label: "DeenSeek", progress: 0.57 },
  { id: "aura", label: "Aura", progress: 0.76 },
  { id: "closing", label: "Signals", progress: 0.95 },
] as const;

export const skills: SkillItem[] = [
  {
    name: "React",
    category: "Frontend",
    color: "#9b8cff",
    note: "Component architecture, interactive UI states, and Aura spatial views.",
  },
  {
    name: "Next.js",
    category: "Frontend",
    color: "#ffffff",
    note: "App Router, full-stack routing, and production delivery for Cutimate & DeenSeek.",
  },
  {
    name: "TypeScript",
    category: "Frontend",
    color: "#7aa2ff",
    note: "End-to-end type safety across UI components, API contracts, and data models.",
  },
  {
    name: "TailwindCSS",
    category: "Frontend",
    color: "#8be9fd",
    note: "Rapid responsive design systems, dark interfaces, and precision spacing.",
  },
  {
    name: "Node.js",
    category: "Backend & Data",
    color: "#a6e3a1",
    note: "REST APIs, backend orchestration, and server-side workflow automation.",
  },
  {
    name: "Python",
    category: "Backend & Data",
    color: "#f9e2af",
    note: "AI prototyping, LLM tooling pipelines, and scripting utilities.",
  },
  {
    name: "PostgreSQL",
    category: "Backend & Data",
    color: "#89b4fa",
    note: "Relational schema design, structured queries, and persistent app state.",
  },
  {
    name: "MongoDB",
    category: "Backend & Data",
    color: "#94e2d5",
    note: "Flexible document storage for chat histories and rapid MVP iteration.",
  },
  {
    name: "Docker",
    category: "Cloud & Craft",
    color: "#74c7ec",
    note: "Containerized local development and reproducible full-stack environments.",
  },
  {
    name: "AWS",
    category: "Cloud & Craft",
    color: "#fab387",
    note: "Cloud fundamentals, deployment workflows, and scalable hosting concepts.",
  },
  {
    name: "Git",
    category: "Cloud & Craft",
    color: "#f38ba8",
    note: "Version control, branching workflows, and collaborative FYP code reviews.",
  },
  {
    name: "Figma",
    category: "Cloud & Craft",
    color: "#cba6f7",
    note: "Wireframing, interaction flows, and translating visual concepts into code.",
  },
];

export const projects: Project[] = [
  {
    slug: "cutimate",
    name: "Cutimate",
    category: "web",
    freqTag: "ch.01 · planner",
    status: "Active · FYP Flagship",
    year: "2024 – Present",
    role: "Full-Stack Developer",
    tagline: "Localized Malaysia holiday & travel planning engine.",
    description:
      "An all-in-one planner that seamlessly integrates federal and state Malaysia public holidays, helping users map long weekends, coordinate trips, and stay organized with localized context.",
    highlights: [
      "Unified calendar engine synced with Malaysian federal & state holiday schedules.",
      "Combines trip planning, leave optimization, and itinerary management in one workspace.",
      "Built as my Software Engineering Final Year Project with focus on everyday usability.",
    ],
    tags: ["Next.js", "TypeScript", "Planner", "Full Stack"],
    githubUrl: "https://github.com/mynnzu/cutimate",
    liveUrl: "https://cutimate.com",
    accentHex: "#9b8cff",
  },
  {
    slug: "deenseek",
    name: "DeenSeek",
    category: "ai",
    freqTag: "ch.02 · verified ai",
    status: "Live · AI Platform",
    year: "2025",
    role: "AI & Full-Stack Builder",
    tagline: "Shariah-compliant AI knowledge with traceable citations.",
    description:
      "A Shariah-compliant AI platform providing verified Islamic knowledge with transparent source citations and persistent chat history designed for structured, trustworthy learning.",
    highlights: [
      "Citation-first response architecture linking answers back to verifiable references.",
      "Persistent multi-session chat threads tailored for ongoing study and reflection.",
      "Clean Next.js interface balancing AI responsiveness with readability and trust.",
    ],
    tags: ["AI", "LLM", "Shariah-compliant", "Next.js"],
    githubUrl: "https://github.com/mynnzu/deenseek",
    liveUrl: "https://deenseek.ai",
    accentHex: "#a78bfa",
  },
  {
    slug: "aura",
    name: "Aura",
    category: "ai",
    freqTag: "ch.03 · interior space ai",
    status: "Live · AI Space Designer",
    year: "2025",
    role: "Design & AI Developer",
    tagline: "AI-powered interior space designer & virtual consultant.",
    description:
      "An AI-powered interior space designer and virtual consultant that helps users visualize rooms, experiment with furniture layouts, and balance lighting & materials with intelligent design guidance.",
    highlights: [
      "Interactive floorplan & room-zoning workflow tailored to room dimensions and daylight.",
      "AI virtual consultant suggesting furniture placement, material palettes, and lighting warmth.",
      "Built in React for rapid side-by-side interior layout comparison and visualization.",
    ],
    tags: ["AI", "React", "Interior Design", "Virtual Consultant"],
    githubUrl: "https://github.com/mynnzu/aura",
    liveUrl: "https://aura-design.ai",
    accentHex: "#c4b5fd",
  },
];

export const education: EducationItem[] = [
  {
    institution: "Universiti Kuala Lumpur (MIIT)",
    program: "Bachelor of Information Technology (Hons.) in Software Engineering",
    period: "Oct 2023 – Feb 2026",
    metric: "CGPA 3.43",
  },
  {
    institution: "Universiti Malaysia Terengganu",
    program: "Foundation in STEM",
    period: "Jan 2022 – Jan 2023",
    metric: "CGPA 3.63",
  },
];

export const certificates: CertificateItem[] = [
  {
    title: "IBM AI Developer",
    issuer: "IBM",
    issuerFull: "IBM",
    credentialId: "RK93U7WMYO64",
    domain: "AI Engineering",
    summary:
      "End-to-end AI application engineering, LLM workflows, Python backends, and deployment.",
    accentColor: "#60a5fa",
  },
  {
    title: "Building Generative AI-Powered Applications with Python",
    issuer: "IBM",
    issuerFull: "IBM",
    issued: "Nov 2026",
    domain: "Generative AI · Python",
    summary:
      "Hands-on generative AI app integration with Python, prompt design, and model APIs.",
    accentColor: "#60a5fa",
  },
  {
    title: "Google Cybersecurity Professional Certificate",
    issuer: "Google",
    issuerFull: "Google",
    issued: "Nov 2026",
    credentialId: "9T3A2CP4IEXF",
    domain: "Cybersecurity",
    summary:
      "Network defense, Linux, SQL security analysis, SIEM monitoring, and incident response.",
    accentColor: "#34d399",
  },
  {
    title: "Google IT Automation with Python Professional Certificate",
    issuer: "Google",
    issuerFull: "Google",
    issued: "Nov 2026",
    credentialId: "VOS7V227U0NH",
    domain: "Automation · Python",
    summary:
      "Python scripting, Git workflows, debugging, testing, and automated cloud operations.",
    accentColor: "#34d399",
  },
  {
    title: "Google AI Professional Certificate",
    issuer: "Google",
    issuerFull: "Google",
    issued: "Oct 2026",
    credentialId: "QW7UGPL2T0N7",
    domain: "Applied AI",
    summary:
      "Practical AI systems, prompt workflows, evaluation, and responsible real-world deployment.",
    accentColor: "#34d399",
  },
  {
    title: "AI Fluency Framework & Foundations",
    issuer: "Anthropic",
    issuerFull: "Anthropic",
    issued: "Aug 2026",
    credentialId: "85ka4svrgabw",
    domain: "AI Fluency",
    summary:
      "Structured human-AI collaboration, delegation, critical verification, and safe AI craft.",
    accentColor: "#c4b5fd",
  },
  {
    title: "Google Project Management Professional Certificate",
    issuer: "Google",
    issuerFull: "Google · Coursera",
    domain: "Project Management",
    summary:
      "Agile delivery, sprint planning, stakeholder alignment, and software project execution.",
    accentColor: "#34d399",
  },
  {
    title: "AWS Cloud Practitioner Essentials",
    issuer: "AWS",
    issuerFull: "Amazon Web Services",
    domain: "Cloud Foundations",
    summary:
      "Core AWS cloud architecture, IAM security, compute, storage, and scalable pricing models.",
    accentColor: "#fbbf24",
  },
];

export const experience: ExperienceItem[] = [
  {
    company: "Professional Project · InQ",
    role: "InQ Knowledge & Professional Development — Institutional Web Platform & CMS",
    dates: "Professional Project",
    tag: "Full-Stack Platform & CMS",
    summary:
      "Designed and built a full-stack institutional web platform and self-editable CMS for an advisory, research, and executive training institute, featuring role-verified cloud administration, interactive publishing, enquiry triage, and phased commerce modules.",
    stack: [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Vite",
      "Express",
      "Firebase (Firestore & Google Auth)",
      "Resend API",
    ],
    achievements: [
      "Built a responsive 5-page institutional web application (Home, About, Research & Consultancy, Training & Education, Knowledge Hub & Contact) with global search, audience-tailored navigation, and accessible editorial UI.",
      "Developed a Google SSO-protected Admin Portal backed by Firebase Firestore with role-based security rules across 14 collections, enabling non-technical staff to publish programmes, events, publications, and site identity updates live without code changes.",
      "Engineered an interactive digital newsletter workspace featuring a full-screen reading modal with adjustable typography, persistent cross-issue bookmarking, live polls, readiness scorecards, subscriber management, and Mailjet/MailerLite-ready static HTML export.",
      "Implemented an end-to-end institutional enquiry and operations workflow with spam protection, server-side Resend email alerts, CSV/JSON export, and toggleable Phase 2 modules for event seat booking, paid/HRD Corp course enrolments, and verifiable certificate issuance.",
    ],
  },
  {
    company: "Freelance",
    role: "Freelance Developer",
    dates: "Ongoing",
    tag: "Mentoring & Delivery",
    achievements: [
      "Final Year Project (FYP) Assistance: Mentored and collaborated with university students across various courses to deliver full-stack web apps, logic architecture, and technical debugging.",
      "Google Gemini Educator Course Service: Provided end-to-end technical guidance for teachers and educators completing the Google Gemini Educator certification.",
    ],
  },
  {
    company: "Professional Development",
    role: "E-Sports Level 2 Course",
    dates: "Marshall Cert.",
    tag: "Operations & Logistics",
    achievements: [
      "Tournament Coordination: Managed tournament logistics including scheduling, bracket operations, and real-time match oversight.",
      "Event Operations: Coordinated venue readiness, crowd flow, and technical standards for competitive gaming events.",
      "Industry Protocols: Applied esports governance, broadcasting standards, and fair-play regulations during live competition.",
    ],
  },
  {
    company: "Google Developer Group KL",
    role: "Google Developer Group Participant",
    dates: "Active",
    tag: "Ecosystem & Learning",
    achievements: [
      "Actively participated in Google Developer Group Kuala Lumpur programs, technical workshops, and collaborative engineering sessions.",
    ],
  },
];

export const SIGNAL_PLACEHOLDERS = [
  "Let's build a web app or software product together...",
  "Let's collaborate on a Next.js or AI product...",
  "I need help shipping a Final Year Project...",
  "Just tuning in to say hello from Kuala Lumpur...",
] as const;
