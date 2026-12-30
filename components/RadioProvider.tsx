"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  STATIONS,
  getStationByPath,
  type Station,
} from "@/lib/data";
import { radioAudio } from "@/lib/audio";

export type GatePhase = "gate" | "intro" | "ready";

type RadioContextValue = {
  station: Station;
  gatePhase: GatePhase;
  soundEnabled: boolean;
  quickViewOpen: boolean;
  activeWorkIndex: number;
  craftRegistration: number;
  malaysiaDescent: number;
  homeProgress: number;
  scrollTargetRef: React.MutableRefObject<number>;
  tuneFlashRef: React.MutableRefObject<number>;
  transmitPulseRef: React.MutableRefObject<number>;
  enterTransmission: (withSound: boolean) => void;
  skipIntro: () => void;
  toggleSound: () => void;
  setQuickViewOpen: (open: boolean) => void;
  toggleQuickView: () => void;
  setActiveWorkIndex: (idx: number) => void;
  setCraftRegistration: (val: number) => void;
  setMalaysiaDescent: (val: number) => void;
  setHomeProgress: (val: number) => void;
  tuneTo: (path: string) => void;
  tuneStep: (delta: -1 | 1) => void;
  flyToHomeProgress: (targetProgress: number) => void;
  triggerTransmitPulse: () => void;
};

const RadioContext = createContext<RadioContextValue | null>(null);

export function RadioProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const station = useMemo(() => getStationByPath(pathname), [pathname]);

  // Replays the Entry Gate on every fresh visit or browser reload of `/`,
  // while staying unlocked as you tune between stations inside the app.
  const [hasEntered, setHasEntered] = useState(() => pathname !== "/");
  const [introActive, setIntroActive] = useState(false);
  const gatePhase: GatePhase =
    pathname !== "/"
      ? "ready"
      : introActive
        ? "intro"
        : hasEntered
          ? "ready"
          : "gate";

  const [soundEnabled, setSoundEnabled] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [activeWorkIndex, setActiveWorkIndex] = useState(0);
  const [craftRegistration, setCraftRegistration] = useState(0);
  const [malaysiaDescent, setMalaysiaDescent] = useState(0);
  const [homeProgress, setHomeProgress] = useState(0);

  const scrollTargetRef = useRef(0);
  const tuneFlashRef = useRef(0);
  const transmitPulseRef = useRef(0);
  const pendingFlyRef = useRef<number | null>(null);
  const introTimerRef = useRef<number | null>(null);
  const prevPathRef = useRef(pathname);

  // Sync DOM scroll & WebGL tuning flash on route change
  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      tuneFlashRef.current = 1.0;

      if (pathname === "/" && pendingFlyRef.current !== null) {
        const target = pendingFlyRef.current;
        pendingFlyRef.current = null;
        window.setTimeout(() => {
          const maxScroll = Math.max(
            document.documentElement.scrollHeight - window.innerHeight,
            1
          );
          window.scrollTo({
            top: target * maxScroll,
            behavior: "smooth",
          });
        }, 140);
      } else {
        scrollTargetRef.current = 0;
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
    }
  }, [pathname]);

  const enterTransmission = useCallback((withSound: boolean) => {
    radioAudio.setEnabled(withSound);
    setSoundEnabled(withSound);
    if (withSound) {
      radioAudio.playAcquire();
    }
    setHasEntered(true);
    scrollTargetRef.current = 0;
    setHomeProgress(0);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      setIntroActive(false);
      return;
    }

    setIntroActive(true);
    if (introTimerRef.current) window.clearTimeout(introTimerRef.current);
    introTimerRef.current = window.setTimeout(() => {
      setIntroActive(false);
    }, 2200);
  }, []);

  const skipIntro = useCallback(() => {
    if (introTimerRef.current) {
      window.clearTimeout(introTimerRef.current);
      introTimerRef.current = null;
    }
    setHasEntered(true);
    setIntroActive(false);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      radioAudio.setEnabled(next);
      if (next) radioAudio.playTick(980);
      return next;
    });
  }, []);

  const toggleQuickView = useCallback(() => {
    setQuickViewOpen((prev) => {
      radioAudio.playTick(prev ? 820 : 1220);
      return !prev;
    });
  }, []);

  const tuneTo = useCallback(
    (path: string) => {
      if (path === pathname) {
        if (path === "/") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }
      setQuickViewOpen(false);
      setHasEntered(true);
      setHomeProgress(0);
      setCraftRegistration(0);
      setMalaysiaDescent(0);
      radioAudio.playTune();
      tuneFlashRef.current = 1.0;
      router.push(path);
    },
    [pathname, router]
  );

  const tuneStep = useCallback(
    (delta: -1 | 1) => {
      const currentIdx = STATIONS.findIndex((s) => s.id === station.id);
      const nextIdx =
        (currentIdx + delta + STATIONS.length) % STATIONS.length;
      tuneTo(STATIONS[nextIdx].path);
    },
    [station.id, tuneTo]
  );

  const flyToHomeProgress = useCallback(
    (targetProgress: number) => {
      radioAudio.playTick(1120);
      if (pathname !== "/") {
        pendingFlyRef.current = targetProgress;
        tuneTo("/");
        return;
      }
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      window.scrollTo({
        top: targetProgress * maxScroll,
        behavior: "smooth",
      });
    },
    [pathname, tuneTo]
  );

  const triggerTransmitPulse = useCallback(() => {
    transmitPulseRef.current = 1.0;
    radioAudio.playTransmit();
  }, []);

  // Global keyboard tuning: ArrowLeft, ArrowRight, Escape, Q (Quick View)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (event.key === "Escape") {
        if (quickViewOpen) {
          event.preventDefault();
          setQuickViewOpen(false);
          return;
        }
        if (gatePhase === "intro") {
          event.preventDefault();
          skipIntro();
          return;
        }
        if (station.id !== "home") {
          event.preventDefault();
          tuneTo("/");
        }
        return;
      }

      if (isTyping || gatePhase !== "ready" || quickViewOpen) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        tuneStep(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        tuneStep(1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [gatePhase, quickViewOpen, skipIntro, station.id, tuneStep, tuneTo]);

  useEffect(() => {
    return () => {
      if (introTimerRef.current) window.clearTimeout(introTimerRef.current);
    };
  }, []);

  const value: RadioContextValue = {
    station,
    gatePhase,
    soundEnabled,
    quickViewOpen,
    activeWorkIndex,
    craftRegistration,
    malaysiaDescent,
    homeProgress,
    scrollTargetRef,
    tuneFlashRef,
    transmitPulseRef,
    enterTransmission,
    skipIntro,
    toggleSound,
    setQuickViewOpen,
    toggleQuickView,
    setActiveWorkIndex,
    setCraftRegistration,
    setMalaysiaDescent,
    setHomeProgress,
    tuneTo,
    tuneStep,
    flyToHomeProgress,
    triggerTransmitPulse,
  };

  return (
    <RadioContext.Provider value={value}>{children}</RadioContext.Provider>
  );
}

export function useRadio() {
  const ctx = useContext(RadioContext);
  if (!ctx) throw new Error("useRadio must be used inside RadioProvider");
  return ctx;
}
