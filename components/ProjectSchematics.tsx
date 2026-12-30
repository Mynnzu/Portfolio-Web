"use client";

import { useState } from "react";
import { radioAudio } from "@/lib/audio";

export default function ProjectSchematic({ slug }: { slug: string }) {
  if (slug === "cutimate") return <CutimatePlannerSchematic />;
  if (slug === "deenseek") return <DeenSeekAssistantSchematic />;
  return <AuraSpaceDesignerSchematic />;
}

/* ============================================================================
 * 01. CUTIMATE — Interactive Malaysia Public Holiday & Trip Planner
 * ========================================================================== */

type CutimatePresetId = "merdeka" | "raya" | "yearend";

const CUTIMATE_PRESETS: Record<
  CutimatePresetId,
  {
    label: string;
    monthLabel: string;
    windowName: string;
    efficiency: string;
    scope: string;
    startDay: number;
    holidays: number[];
    bridgeLeave: number[];
    weekends: number[];
    itinerary: { day: string; plan: string }[];
    tip: string;
  }
> = {
  merdeka: {
    label: "Merdeka Break",
    monthLabel: "AUG 2026",
    windowName: "4-Day Merdeka Escape",
    efficiency: "+1 AL → 4 Days Off",
    scope: "Federal + All 13 States",
    startDay: 17,
    holidays: [31],
    bridgeLeave: [28],
    weekends: [22, 23, 29, 30],
    itinerary: [
      { day: "Fri 28", plan: "Leave KL early → Cameron Highlands" },
      { day: "Sat 29", plan: "Tea valley sunrise & Mossy Forest" },
      { day: "Sun 30", plan: "Ipoh old town coffee & heritage walk" },
      { day: "Mon 31", plan: "Merdeka brunch & return to KL" },
    ],
    tip: "Take 1 annual leave day on Fri Aug 28 to bridge Sat–Mon Merdeka into a relaxed 4-day highland loop.",
  },
  raya: {
    label: "Raya Stretch",
    monthLabel: "MAR 2026",
    windowName: "9-Day Aidilfitri Break",
    efficiency: "+3 AL → 9 Days Off",
    scope: "National · 16 Regions",
    startDay: 16,
    holidays: [20, 21],
    bridgeLeave: [17, 18, 19],
    weekends: [22, 28, 29],
    itinerary: [
      { day: "Mar 17–19", plan: "Early balik kampung — beat highway peak" },
      { day: "Mar 20–21", plan: "Hari Raya Aidilfitri family gatherings" },
      { day: "Mar 22", plan: "Open house & coastal drive to Penang" },
      { day: "Mar 23", plan: "Smooth post-peak drive back to KL" },
    ],
    tip: "Bridging Tue–Thu ahead of Raya avoids peak traffic surges while unlocking a full week away.",
  },
  yearend: {
    label: "Year-End",
    monthLabel: "DEC 2026",
    windowName: "5-Day Borneo Reset",
    efficiency: "+2 AL → 5 Days Off",
    scope: "KL · Selangor · Sabah",
    startDay: 14,
    holidays: [25, 31],
    bridgeLeave: [28, 29],
    weekends: [19, 20, 26, 27],
    itinerary: [
      { day: "Fri 25", plan: "Fly KUL → Kota Kinabalu (BKI)" },
      { day: "Sat 26", plan: "Kundasang highlands & Kinabalu view" },
      { day: "Sun 27", plan: "Desa Dairy Farm & sunset waterfront" },
      { day: "Mon 28", plan: "Island hopping → evening flight home" },
    ],
    tip: "Combine Dec 25 public holiday with the weekend and 1–2 leave days for an off-peak Sabah retreat.",
  },
};

function CutimatePlannerSchematic() {
  const [preset, setPreset] = useState<CutimatePresetId>("merdeka");
  const current = CUTIMATE_PRESETS[preset];
  const holidaySet = new Set(current.holidays);
  const leaveSet = new Set(current.bridgeLeave);
  const weekendSet = new Set(current.weekends);

  return (
    <div className="relative overflow-hidden border-b border-white/10 bg-[#06060b]/95 px-5 py-5 sm:px-7">
      {/* Top Bar + Interactive Malaysia Break Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="hud-mono flex items-center gap-2 text-[10px] text-[var(--ink-dim)]">
          <span>PLANNER // MY PUBLIC HOLIDAYS</span>
          <span className="hidden text-emerald-300/90 sm:inline">
            ● {current.monthLabel}
          </span>
        </div>

        <div
          className="hud-mono flex flex-wrap gap-1.5"
          role="group"
          aria-label="Preview Cutimate holiday breaks"
        >
          {(Object.keys(CUTIMATE_PRESETS) as CutimatePresetId[]).map((id) => {
            const active = preset === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setPreset(id);
                  radioAudio.playTick(1240);
                }}
                className={`rounded-full border px-2.5 py-0.5 text-[10px] transition ${
                  active
                    ? "border-[#8b7aff] bg-[#8b7aff]/20 text-white"
                    : "border-white/12 bg-white/[0.02] text-[var(--ink-secondary)] hover:border-white/30 hover:text-white"
                }`}
              >
                {CUTIMATE_PRESETS[id].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Calendar Matrix + Localized Trip Itinerary */}
      <div className="mt-4 grid items-start gap-5 md:grid-cols-[1.2fr_1fr]">
        {/* Left: Localized Malaysia Holiday Calendar */}
        <div className="rounded-lg border border-white/10 bg-[#050509] p-3.5">
          <div className="hud-mono mb-2.5 flex items-center justify-between text-[10px]">
            <span className="text-white">{current.windowName}</span>
            <span className="text-emerald-300">{current.efficiency}</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((d) => (
              <span
                key={d}
                className="hud-mono text-center text-[8px] text-[var(--ink-dim)]"
              >
                {d}
              </span>
            ))}

            {Array.from({ length: 21 }, (_, idx) => {
              const rawDay = current.startDay + idx;
              const day = rawDay > 31 ? rawDay - 31 : rawDay;
              const isHoliday = holidaySet.has(rawDay);
              const isLeave = leaveSet.has(rawDay);
              const isWeekend = weekendSet.has(rawDay);

              return (
                <div
                  key={rawDay}
                  className={`hud-mono relative flex h-8 flex-col items-center justify-center rounded border text-[10px] transition ${
                    isHoliday
                      ? "border-[#8b7aff] bg-[#8b7aff]/25 font-medium text-white shadow-[0_0_12px_rgba(139,122,255,0.35)]"
                      : isLeave
                        ? "border-emerald-400/65 bg-emerald-400/15 font-medium text-emerald-200"
                        : isWeekend
                          ? "border-[#fde68a]/30 bg-[#fde68a]/[0.06] text-[#fde68a]/90"
                          : "border-white/[0.06] bg-white/[0.015] text-[var(--ink-dim)]"
                  }`}
                >
                  <span>{String(day).padStart(2, "0")}</span>
                  {isHoliday && (
                    <span className="text-[7px] leading-none text-[#c4b5fd]">
                      PH
                    </span>
                  )}
                  {isLeave && (
                    <span className="text-[7px] leading-none text-emerald-300">
                      +AL
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Compact Legend */}
          <div className="hud-mono mt-3 flex flex-wrap items-center gap-3 border-t border-white/10 pt-2.5 text-[9px] text-[var(--ink-dim)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-[#8b7aff]" />
              Public Holiday (PH)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-emerald-400" />
              Bridge Leave (+AL)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-[#fde68a]/70" />
              Weekend
            </span>
          </div>
        </div>

        {/* Right: Trip Itinerary & Planner Note */}
        <div className="flex flex-col justify-between gap-3.5 border-t border-white/10 pt-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
          <div className="hud-mono flex items-center justify-between text-[10px]">
            <span className="text-[var(--ink-dim)]">Coverage</span>
            <span className="text-[#c4b5fd]">{current.scope}</span>
          </div>

          {/* Synced Itinerary Steps */}
          <div>
            <span className="hud-mono block text-[9px] uppercase tracking-[0.12em] text-[var(--ink-dim)]">
              Synced trip timeline
            </span>
            <ul className="mt-2 space-y-1.5">
              {current.itinerary.map((stop) => (
                <li
                  key={stop.day}
                  className="flex items-baseline gap-2.5 text-[11px]"
                >
                  <span className="hud-mono w-14 shrink-0 text-[9px] text-[#c4b5fd]">
                    {stop.day}
                  </span>
                  <span className="text-white/85">{stop.plan}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Planner Tip */}
          <div className="rounded-lg border border-emerald-400/25 bg-emerald-400/[0.06] p-3">
            <span className="hud-mono block text-[9px] uppercase tracking-[0.12em] text-emerald-300">
              ✦ Smart Leave Tip
            </span>
            <p className="mt-1 text-[11px] leading-relaxed text-white/85">
              {current.tip}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 02. DEENSEEK — Interactive Shariah-Compliant Verified AI Knowledge Studio
 * ========================================================================== */

type DeenSeekTopicId = "musafir" | "zakat" | "adhkar";

const DEENSEEK_TOPICS: Record<
  DeenSeekTopicId,
  {
    label: string;
    threadTitle: string;
    query: string;
    answerLead: string;
    answerBody: string;
    grounding: string;
    sources: {
      id: number;
      title: string;
      detail: string;
      grade: string;
    }[];
  }
> = {
  musafir: {
    label: "Musafir Prayer",
    threadTitle: "Musafir Prayer Rules",
    query:
      "When can a traveler shorten (Qasr) prayers on a KL → Penang road trip?",
    answerLead: "Permissible once past city boundaries on journeys ≥ 81–89 km.",
    answerBody:
      "Four-rakaat prayers (Dhuhr, Asr, Isha) may be shortened to 2 rakaat and combined (Jama') for up to 3 full days, excluding arrival and departure days.",
    grounding: "99.4% verified",
    sources: [
      {
        id: 1,
        title: "Surah An-Nisa' 4:101",
        detail: "Qur'anic basis permitting shortening prayers during travel.",
        grade: "Primary · Qur'an",
      },
      {
        id: 2,
        title: "Al-Fiqh al-Manhaji · Shafi'i",
        detail: "2 marhalah (~81–89 km) distance & 3-day stay guidance.",
        grade: "Verified · Fiqh",
      },
    ],
  },
  zakat: {
    label: "Zakat Savings",
    threadTitle: "Zakat on Savings (MY)",
    query: "How do I calculate annual Zakat on my savings account in Malaysia?",
    answerLead: "2.5% on qualifying balance held above Nisab for 1 lunar year.",
    answerBody:
      "Compare your lowest savings balance over one Hijri year (haul) against your state's current Nisab (~85g gold value). If it meets or exceeds Nisab, multiply by 2.5%.",
    grounding: "99.1% verified",
    sources: [
      {
        id: 1,
        title: "Surah At-Tawbah 9:103",
        detail: "Obligation of purifying wealth through Zakat.",
        grade: "Primary · Qur'an",
      },
      {
        id: 2,
        title: "PPZ-MAIWP / JAKIM Guide",
        detail: "Malaysian annual Nisab benchmark & haul rules.",
        grade: "Verified · Authority",
      },
    ],
  },
  adhkar: {
    label: "Daily Adhkar",
    threadTitle: "Morning Adhkar Refs",
    query:
      "Give me an authentic morning remembrance with its exact hadith chain.",
    answerLead: "Sayyidul Istighfar & Ayat al-Kursi recited after Fajr.",
    answerBody:
      "Reciting Sayyidul Istighfar with conviction in the morning affirms tawhid, gratitude, and seeking forgiveness — authenticated in Sahih al-Bukhari.",
    grounding: "100% verified",
    sources: [
      {
        id: 1,
        title: "Sahih al-Bukhari #6306",
        detail: "Narrated by Shaddad ibn Aws regarding Sayyidul Istighfar.",
        grade: "Sahih · Bukhari",
      },
      {
        id: 2,
        title: "Hisn al-Muslim · Morning",
        detail: "Verified compilation of Prophetic morning supplications.",
        grade: "Authenticated",
      },
    ],
  },
};

function DeenSeekAssistantSchematic() {
  const [topic, setTopic] = useState<DeenSeekTopicId>("musafir");
  const [focusedSource, setFocusedSource] = useState<number>(1);
  const current = DEENSEEK_TOPICS[topic];

  const switchTopic = (id: DeenSeekTopicId) => {
    setTopic(id);
    setFocusedSource(1);
    radioAudio.playTick(1260);
  };

  return (
    <div className="relative overflow-hidden border-b border-white/10 bg-[#06060b]/95 px-5 py-5 sm:px-7">
      {/* Top Bar + Verified Topic Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="hud-mono flex items-center gap-2 text-[10px] text-[var(--ink-dim)]">
          <span>KNOWLEDGE ENGINE // TRACEABLE SHARIAH AI</span>
          <span className="hidden text-[#c4b5fd] sm:inline">
            ♦ {current.grounding}
          </span>
        </div>

        <div
          className="hud-mono flex flex-wrap gap-1.5"
          role="group"
          aria-label="Preview DeenSeek verified queries"
        >
          {(Object.keys(DEENSEEK_TOPICS) as DeenSeekTopicId[]).map((id) => {
            const active = topic === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => switchTopic(id)}
                className={`rounded-full border px-2.5 py-0.5 text-[10px] transition ${
                  active
                    ? "border-[#8b7aff] bg-[#8b7aff]/20 text-white"
                    : "border-white/12 bg-white/[0.02] text-[var(--ink-secondary)] hover:border-white/30 hover:text-white"
                }`}
              >
                {DEENSEEK_TOPICS[id].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Stream + Traceable Citation Inspector */}
      <div className="mt-4 grid items-start gap-5 md:grid-cols-[1.3fr_1fr]">
        {/* Left: Persistent Chat Bubble + Cited Answer */}
        <div className="space-y-3 rounded-lg border border-white/10 bg-[#050509] p-4">
          {/* User Prompt */}
          <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
            <span className="hud-mono block text-[9px] uppercase tracking-[0.12em] text-[var(--ink-dim)]">
              Question
            </span>
            <p className="mt-1 text-xs leading-relaxed text-white">
              “{current.query}”
            </p>
          </div>

          {/* Grounded AI Response with Interactive Citation Pills */}
          <div className="rounded-lg border border-[#8b7aff]/35 bg-[#8b7aff]/[0.06] px-3.5 py-3">
            <div className="hud-mono flex items-center justify-between text-[9px]">
              <span className="text-[#c4b5fd]">✦ DEENSEEK VERIFIED ANSWER</span>
              <span className="text-emerald-300">● {current.grounding}</span>
            </div>
            <p className="mt-1.5 text-xs font-medium leading-relaxed text-white">
              {current.answerLead}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
              {current.answerBody}{" "}
              {current.sources.map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => {
                    setFocusedSource(src.id);
                    radioAudio.playTick(1400);
                  }}
                  className={`hud-mono ml-1 inline-flex items-center rounded border px-1.5 py-0.5 text-[9px] transition ${
                    focusedSource === src.id
                      ? "border-[#8b7aff] bg-[#8b7aff]/30 text-white"
                      : "border-white/15 bg-white/[0.04] text-[#c4b5fd] hover:border-[#8b7aff]"
                  }`}
                >
                  [{src.id}]
                </button>
              ))}
            </p>
          </div>
        </div>

        {/* Right: Traceable Source Cards + Persistent Thread History */}
        <div className="flex flex-col justify-between gap-3.5 border-t border-white/10 pt-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
          <div>
            <span className="hud-mono block text-[9px] uppercase tracking-[0.12em] text-[var(--ink-dim)]">
              Traceable citations (click to inspect)
            </span>
            <div className="mt-2 space-y-2">
              {current.sources.map((src) => {
                const isActive = focusedSource === src.id;
                return (
                  <button
                    key={src.id}
                    type="button"
                    onClick={() => {
                      setFocusedSource(src.id);
                      radioAudio.playTick(1400);
                    }}
                    className={`w-full rounded-lg border p-2.5 text-left transition ${
                      isActive
                        ? "border-[#8b7aff]/60 bg-[#8b7aff]/12"
                        : "border-white/10 bg-white/[0.02] hover:border-white/25"
                    }`}
                  >
                    <div className="hud-mono flex items-center justify-between gap-2 text-[9px]">
                      <span className="font-medium text-white">
                        [{src.id}] {src.title}
                      </span>
                      <span className="text-emerald-300">{src.grade}</span>
                    </div>
                    <p className="mt-1 text-[10px] leading-relaxed text-[var(--ink-secondary)]">
                      {src.detail}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Saved Persistent Threads */}
          <div className="border-t border-white/10 pt-3">
            <span className="hud-mono block text-[9px] uppercase tracking-[0.12em] text-[var(--ink-dim)]">
              Saved learning threads
            </span>
            <div className="hud-mono mt-1.5 flex flex-wrap gap-1.5 text-[9px]">
              {(Object.keys(DEENSEEK_TOPICS) as DeenSeekTopicId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => switchTopic(id)}
                  className={`rounded border px-2 py-0.5 transition ${
                    topic === id
                      ? "border-[#8b7aff]/50 bg-[#8b7aff]/15 text-white"
                      : "border-white/10 text-[var(--ink-dim)] hover:text-white"
                  }`}
                >
                  {topic === id ? "● " : "○ "}
                  {DEENSEEK_TOPICS[id].threadTitle}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 03. AURA — Interactive AI Interior Space Designer & Virtual Consultant
 * ========================================================================== */

type AuraPresetId = "lounge" | "studio" | "sanctuary";
type AuraLightingMode = "daylight" | "evening";

const AURA_PRESETS: Record<
  AuraPresetId,
  {
    label: string;
    dimensions: string;
    dimW: string;
    dimH: string;
    style: string;
    lightingDay: string;
    lightingEve: string;
    clearance: string;
    aiNote: string;
    materials: { name: string; hex: string }[];
  }
> = {
  lounge: {
    label: "Living Lounge",
    dimensions: "4.8M × 4.0M",
    dimW: "4.8m",
    dimH: "4.0m",
    style: "Japandi Warm",
    lightingDay: "5200K North Daylight",
    lightingEve: "2700K Soft Ambient",
    clearance: "95cm flow · +28% open",
    aiNote:
      "Angle accent chair 25° toward window bay to maximize daylight and keep a clear 95cm entry walkway.",
    materials: [
      { name: "Warm Oak", hex: "#d6c0a1" },
      { name: "Bouclé", hex: "#e8e3da" },
      { name: "Sage", hex: "#86a892" },
      { name: "Slate", hex: "#383848" },
    ],
  },
  studio: {
    label: "Design Studio",
    dimensions: "4.2M × 3.6M",
    dimW: "4.2m",
    dimH: "3.6m",
    style: "Focus Loft",
    lightingDay: "4800K Glare-Free",
    lightingEve: "3000K Task Lamp",
    clearance: "105cm chair zone",
    aiNote:
      "Set workstation perpendicular to window glazing to eliminate monitor glare while keeping shelving within reach.",
    materials: [
      { name: "Walnut", hex: "#b49370" },
      { name: "Matte Black", hex: "#282832" },
      { name: "Ambient LED", hex: "#8b7aff" },
      { name: "Stone", hex: "#c7c5c0" },
    ],
  },
  sanctuary: {
    label: "Bedroom Suite",
    dimensions: "4.4M × 3.8M",
    dimW: "4.4m",
    dimH: "3.8m",
    style: "Calm Sanctuary",
    lightingDay: "4500K Soft Morning",
    lightingEve: "2400K Warm Sconces",
    clearance: "78cm bedside flow",
    aiNote:
      "Center queen frame on woven rug with dual 2400K lamps and tuck reading nook into the sunlit corner.",
    materials: [
      { name: "Oat Linen", hex: "#e4dccf" },
      { name: "Natural Ash", hex: "#c8b295" },
      { name: "Dusk Violet", hex: "#7d729c" },
      { name: "Graphite", hex: "#353340" },
    ],
  },
};

function AuraSpaceDesignerSchematic() {
  const [preset, setPreset] = useState<AuraPresetId>("lounge");
  const [lightingMode, setLightingMode] =
    useState<AuraLightingMode>("daylight");
  const current = AURA_PRESETS[preset];
  const isEvening = lightingMode === "evening";

  return (
    <div className="relative overflow-hidden border-b border-white/10 bg-[#06060b]/95 px-5 py-5 sm:px-7">
      {/* Top Bar + Interactive Room Preset & Lighting Mode Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="hud-mono flex items-center gap-2 text-[10px] text-[var(--ink-dim)]">
          <span>INTERIOR STUDIO // AI FLOORPLAN</span>
          <span className="hidden text-[#c4b5fd] sm:inline">
            ◈ {current.dimensions}
          </span>
        </div>

        <div className="hud-mono flex flex-wrap items-center gap-1.5">
          {(Object.keys(AURA_PRESETS) as AuraPresetId[]).map((id) => {
            const active = preset === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setPreset(id);
                  radioAudio.playTick(1280);
                }}
                className={`rounded-full border px-2.5 py-0.5 text-[10px] transition ${
                  active
                    ? "border-[#8b7aff] bg-[#8b7aff]/20 text-white"
                    : "border-white/12 bg-white/[0.02] text-[var(--ink-secondary)] hover:border-white/30 hover:text-white"
                }`}
              >
                {AURA_PRESETS[id].label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setLightingMode((m) =>
                m === "daylight" ? "evening" : "daylight"
              );
              radioAudio.playTick(1460);
            }}
            aria-label="Toggle daylight and evening interior lighting"
            className={`rounded-full border px-2.5 py-0.5 text-[10px] transition ${
              isEvening
                ? "border-[#fde68a]/60 bg-[#fde68a]/15 text-[#fde68a]"
                : "border-white/15 bg-white/[0.04] text-white/85 hover:border-white/40"
            }`}
          >
            {isEvening ? "☾ 2700K" : "☀ Daylight"}
          </button>
        </div>
      </div>

      {/* Main Blueprint + AI Consultant Breakdown */}
      <div className="mt-4 grid items-center gap-5 md:grid-cols-[1.35fr_1fr]">
        {/* Architectural Top-Down Interior Floorplan SVG */}
        <svg
          viewBox="0 0 320 176"
          fill="none"
          aria-label={`${current.label} architectural interior floorplan`}
          className="h-44 w-full rounded-lg border border-white/10 bg-[#050509] sm:h-48"
        >
          <defs>
            <linearGradient
              id="auraDaylight"
              x1="150"
              y1="24"
              x2="150"
              y2="132"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0%"
                stopColor={isEvening ? "#6366f1" : "#a78bfa"}
                stopOpacity={isEvening ? "0.09" : "0.26"}
              />
              <stop
                offset="55%"
                stopColor={isEvening ? "#4f46e5" : "#f5d0a9"}
                stopOpacity={isEvening ? "0.03" : "0.1"}
              />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="auraWarmLamp" cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stopColor="#fde68a"
                stopOpacity={isEvening ? "0.68" : "0.32"}
              />
              <stop
                offset="55%"
                stopColor="#f59e0b"
                stopOpacity={isEvening ? "0.24" : "0.08"}
              />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Architectural drafting grid */}
          <path
            d="M40 0V176M80 0V176M120 0V176M160 0V176M200 0V176M240 0V176M280 0V176M0 32H320M0 64H320M0 96H320M0 128H320M0 160H320"
            stroke="rgba(255,255,255,0.04)"
            strokeWidth="1"
          />

          {/* Top & Left architectural dimension lines */}
          <g
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="0.8"
            fill="rgba(255,255,255,0.45)"
            fontSize="7"
            fontFamily="monospace"
          >
            <line x1="34" y1="12" x2="286" y2="12" />
            <line x1="34" y1="9" x2="34" y2="15" />
            <line x1="286" y1="9" x2="286" y2="15" />
            <rect
              x="145"
              y="6"
              width="30"
              height="10"
              fill="#050509"
              stroke="none"
            />
            <text x="160" y="14" textAnchor="middle" stroke="none">
              {current.dimW}
            </text>

            <line x1="16" y1="24" x2="16" y2="154" />
            <line x1="13" y1="24" x2="19" y2="24" />
            <line x1="13" y1="154" x2="19" y2="154" />
            <text
              x="12"
              y="91"
              textAnchor="middle"
              stroke="none"
              transform="rotate(-90 12 91)"
            >
              {current.dimH}
            </text>
          </g>

          {/* Double-line exterior architectural walls with door gap on bottom-left */}
          <path
            d="M34 24 H286 V154 H92 M54 154 H34 V24"
            stroke="rgba(255,255,255,0.46)"
            strokeWidth="2.4"
            strokeLinejoin="miter"
          />
          <path
            d="M38 28 H282 V150 H92 M54 150 H38 V28"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="0.9"
          />

          {/* Architectural Entry Door Leaf + Quarter-Circle Swing Arc */}
          <line
            x1="54"
            y1="154"
            x2="54"
            y2="120"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="1.4"
          />
          <path
            d="M54 120 A34 34 0 0 1 88 154"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="0.9"
            strokeDasharray="2.5 2.5"
          />

          {/* Panoramic Window Glazing + Dynamic Daylight / Moonlit Cone */}
          <polygon
            points="94,25 224,25 248,118 70,118"
            fill="url(#auraDaylight)"
          />
          <line
            x1="94"
            y1="24"
            x2="224"
            y2="24"
            stroke={isEvening ? "#6366f1" : "#a78bfa"}
            strokeWidth="3.2"
          />
          <line
            x1="137"
            y1="22"
            x2="137"
            y2="26"
            stroke="#050509"
            strokeWidth="1.5"
          />
          <line
            x1="181"
            y1="22"
            x2="181"
            y2="26"
            stroke="#050509"
            strokeWidth="1.5"
          />

          {/* PRESET 1: LIVING LOUNGE */}
          {preset === "lounge" && (
            <g>
              <rect
                x="88"
                y="46"
                width="142"
                height="84"
                rx="4"
                fill="rgba(214,192,161,0.05)"
                stroke="rgba(214,192,161,0.26)"
                strokeWidth="1"
                strokeDasharray="3 2"
              />
              <path
                d="M104 92 H214 V120 H104 Z"
                fill="rgba(139,122,255,0.16)"
                stroke="#a78bfa"
                strokeWidth="1.2"
              />
              <rect
                x="104"
                y="112"
                width="110"
                height="8"
                rx="1.5"
                fill="rgba(139,122,255,0.28)"
                stroke="#c4b5fd"
                strokeWidth="0.8"
              />
              <rect
                x="184"
                y="68"
                width="30"
                height="24"
                rx="2"
                fill="rgba(139,122,255,0.14)"
                stroke="#a78bfa"
                strokeWidth="1.1"
              />
              <line
                x1="140"
                y1="92"
                x2="140"
                y2="112"
                stroke="rgba(196,181,253,0.45)"
                strokeWidth="0.9"
              />
              <line
                x1="178"
                y1="92"
                x2="178"
                y2="112"
                stroke="rgba(196,181,253,0.45)"
                strokeWidth="0.9"
              />
              <circle
                cx="148"
                cy="70"
                r="14"
                fill="rgba(232,227,218,0.08)"
                stroke="rgba(232,227,218,0.65)"
                strokeWidth="1.1"
              />
              <circle
                cx="148"
                cy="70"
                r="4.5"
                stroke="rgba(253,230,138,0.55)"
                strokeWidth="0.8"
              />
              <g transform="translate(64 68) rotate(-25)">
                <rect
                  x="-11"
                  y="-10"
                  width="22"
                  height="20"
                  rx="5"
                  fill="rgba(214,192,161,0.12)"
                  stroke="rgba(214,192,161,0.7)"
                  strokeWidth="1.1"
                />
                <path
                  d="M-8 -8 H8"
                  stroke="#f5d0a9"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </g>
              <rect
                x="254"
                y="50"
                width="20"
                height="68"
                rx="2"
                fill="rgba(255,255,255,0.04)"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="1"
              />
              <line
                x1="270"
                y1="62"
                x2="270"
                y2="106"
                stroke="#c4b5fd"
                strokeWidth="1.8"
              />
              <circle
                cx="230"
                cy="116"
                r={isEvening ? 30 : 18}
                fill="url(#auraWarmLamp)"
              />
              <circle cx="230" cy="116" r="3" fill="#fde68a" />
              <g transform="translate(52 38)" stroke="#86efac" strokeWidth="1">
                <circle
                  r="7"
                  fill="rgba(134,239,172,0.12)"
                  strokeOpacity="0.6"
                />
                <path
                  d="M-5 0H5M0 -5V5M-3.5 -3.5L3.5 3.5M-3.5 3.5L3.5 -3.5"
                  strokeOpacity="0.75"
                />
              </g>
              <g
                transform="translate(264 134)"
                stroke="#86efac"
                strokeWidth="1"
              >
                <circle
                  r="6"
                  fill="rgba(134,239,172,0.12)"
                  strokeOpacity="0.6"
                />
                <path
                  d="M-4 0H4M0 -4V4M-3 -3L3 3M-3 3L3 -3"
                  strokeOpacity="0.75"
                />
              </g>
              <path
                d="M72 146 C76 126, 84 114, 96 106"
                stroke="#34d399"
                strokeWidth="1"
                strokeDasharray="2 3"
              />
              <text
                x="148"
                y="42"
                fill="rgba(255,255,255,0.42)"
                fontSize="6.5"
                fontFamily="monospace"
                textAnchor="middle"
              >
                CONVERSATION ZONE
              </text>
            </g>
          )}

          {/* PRESET 2: DESIGN STUDIO */}
          {preset === "studio" && (
            <g>
              <path
                d="M42 42V114M45 42V114M48 42V114"
                stroke="rgba(214,192,161,0.35)"
                strokeWidth="0.9"
              />
              <rect
                x="104"
                y="46"
                width="108"
                height="28"
                rx="3"
                fill="rgba(139,122,255,0.16)"
                stroke="#a78bfa"
                strokeWidth="1.2"
              />
              <rect
                x="122"
                y="50"
                width="32"
                height="5"
                rx="1"
                fill="#e9e4ff"
                fillOpacity="0.75"
              />
              <rect
                x="160"
                y="50"
                width="32"
                height="5"
                rx="1"
                fill="#e9e4ff"
                fillOpacity="0.75"
              />
              <rect
                x="142"
                y="61"
                width="28"
                height="6"
                rx="1.5"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="0.8"
              />
              <circle
                cx="158"
                cy="90"
                r="12"
                fill="rgba(255,255,255,0.06)"
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="1.1"
              />
              <path
                d="M148 96 Q158 104 168 96"
                stroke="#c4b5fd"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <rect
                x="252"
                y="38"
                width="22"
                height="98"
                rx="2"
                fill="rgba(214,192,161,0.07)"
                stroke="rgba(214,192,161,0.45)"
                strokeWidth="1"
              />
              <path
                d="M252 62H274M252 86H274M252 110H274"
                stroke="rgba(214,192,161,0.3)"
                strokeWidth="0.9"
              />
              <rect
                x="176"
                y="114"
                width="28"
                height="24"
                rx="6"
                fill="rgba(255,255,255,0.05)"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="1"
              />
              <circle
                cx="218"
                cy="126"
                r="8"
                fill="rgba(253,230,138,0.08)"
                stroke="rgba(253,230,138,0.5)"
                strokeWidth="0.9"
              />
              <circle
                cx="114"
                cy="56"
                r={isEvening ? 28 : 16}
                fill="url(#auraWarmLamp)"
              />
              <circle cx="114" cy="56" r="2.5" fill="#fde68a" />
              <g transform="translate(68 44)" stroke="#86efac" strokeWidth="1">
                <circle
                  r="7.5"
                  fill="rgba(134,239,172,0.12)"
                  strokeOpacity="0.6"
                />
                <path
                  d="M-5 0H5M0 -5V5M-3.5 -3.5L3.5 3.5M-3.5 3.5L3.5 -3.5"
                  strokeOpacity="0.75"
                />
              </g>
              <text
                x="158"
                y="40"
                fill="rgba(255,255,255,0.42)"
                fontSize="6.5"
                fontFamily="monospace"
                textAnchor="middle"
              >
                WORKSTATION · GLARE-FREE AXIS
              </text>
            </g>
          )}

          {/* PRESET 3: BEDROOM SUITE */}
          {preset === "sanctuary" && (
            <g>
              <rect
                x="96"
                y="50"
                width="126"
                height="86"
                rx="4"
                fill="rgba(228,220,207,0.05)"
                stroke="rgba(228,220,207,0.24)"
                strokeWidth="1"
                strokeDasharray="3 2"
              />
              <rect
                x="118"
                y="38"
                width="82"
                height="86"
                rx="4"
                fill="rgba(139,122,255,0.14)"
                stroke="#a78bfa"
                strokeWidth="1.2"
              />
              <rect
                x="116"
                y="34"
                width="86"
                height="6"
                rx="2"
                fill="rgba(214,192,161,0.4)"
              />
              <rect
                x="125"
                y="45"
                width="30"
                height="14"
                rx="4"
                fill="rgba(255,255,255,0.12)"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="0.9"
              />
              <rect
                x="163"
                y="45"
                width="30"
                height="14"
                rx="4"
                fill="rgba(255,255,255,0.12)"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="0.9"
              />
              <path
                d="M118 76 H200 M118 102 H200"
                stroke="rgba(196,181,253,0.4)"
                strokeWidth="1"
              />
              <rect
                x="92"
                y="40"
                width="18"
                height="18"
                rx="2"
                fill="rgba(255,255,255,0.05)"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="0.9"
              />
              <circle
                cx="101"
                cy="49"
                r={isEvening ? 24 : 14}
                fill="url(#auraWarmLamp)"
              />
              <circle cx="101" cy="49" r="2.3" fill="#fde68a" />
              <rect
                x="208"
                y="40"
                width="18"
                height="18"
                rx="2"
                fill="rgba(255,255,255,0.05)"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="0.9"
              />
              <circle
                cx="217"
                cy="49"
                r={isEvening ? 24 : 14}
                fill="url(#auraWarmLamp)"
              />
              <circle cx="217" cy="49" r="2.3" fill="#fde68a" />
              <rect
                x="252"
                y="40"
                width="24"
                height="96"
                rx="2"
                fill="rgba(255,255,255,0.04)"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="1"
              />
              <line
                x1="258"
                y1="40"
                x2="258"
                y2="136"
                stroke="rgba(255,255,255,0.18)"
                strokeDasharray="4 2"
              />
              <g transform="translate(60 72) rotate(18)">
                <rect
                  x="-11"
                  y="-10"
                  width="22"
                  height="20"
                  rx="6"
                  fill="rgba(228,220,207,0.1)"
                  stroke="rgba(228,220,207,0.55)"
                  strokeWidth="1"
                />
              </g>
              <g transform="translate(56 42)" stroke="#86efac" strokeWidth="1">
                <circle
                  r="6.5"
                  fill="rgba(134,239,172,0.12)"
                  strokeOpacity="0.6"
                />
                <path
                  d="M-4.5 0H4.5M0 -4.5V4.5M-3 -3L3 3M-3 3L3 -3"
                  strokeOpacity="0.75"
                />
              </g>
              <text
                x="159"
                y="146"
                fill="rgba(255,255,255,0.42)"
                fontSize="6.5"
                fontFamily="monospace"
                textAnchor="middle"
              >
                SLEEP SANCTUARY · {isEvening ? "2400K WARM" : "MORNING LIGHT"}
              </text>
            </g>
          )}
        </svg>

        {/* Right Column: AI Interior Consultant Telemetry & Material Swatches */}
        <div className="flex flex-col justify-between gap-3.5 border-t border-white/10 pt-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
          <div className="hud-mono space-y-2 text-[10px]">
            <div className="flex items-center justify-between text-[var(--ink-secondary)]">
              <span>Style profile</span>
              <span className="text-white">{current.style}</span>
            </div>
            <div className="flex items-center justify-between text-[var(--ink-secondary)]">
              <span>Lighting tone</span>
              <span className="text-[#fde68a]">
                {isEvening ? current.lightingEve : current.lightingDay}
              </span>
            </div>
            <div className="flex items-center justify-between text-[var(--ink-secondary)]">
              <span>Circulation</span>
              <span className="text-emerald-300">{current.clearance}</span>
            </div>
          </div>

          {/* Material Swatch Palette */}
          <div>
            <span className="hud-mono block text-[9px] uppercase tracking-[0.12em] text-[var(--ink-dim)]">
              Suggested materials
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {current.materials.map((mat) => (
                <span
                  key={mat.name}
                  className="hud-mono inline-flex items-center gap-1.5 rounded border border-white/10 bg-white/[0.02] px-2 py-0.5 text-[9px] text-[var(--ink-secondary)]"
                >
                  <span
                    className="h-2 w-2 rounded-full border border-white/25"
                    style={{ backgroundColor: mat.hex }}
                  />
                  {mat.name}
                </span>
              ))}
            </div>
          </div>

          {/* Virtual Consultant Suggestion Box */}
          <div className="rounded-lg border border-[#8b7aff]/30 bg-[#8b7aff]/[0.07] p-3">
            <span className="hud-mono block text-[9px] uppercase tracking-[0.12em] text-[#c4b5fd]">
              ✦ AI Consultant Note
            </span>
            <p className="mt-1 text-[11px] leading-relaxed text-white/85">
              {current.aiNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
