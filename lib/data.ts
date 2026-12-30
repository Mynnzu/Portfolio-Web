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
  achievements: string[];
};

export type EducationItem = {
  institution: string;
  program: string;
  period: string;
  metric: string;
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

export const experience: ExperienceItem[] = [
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
