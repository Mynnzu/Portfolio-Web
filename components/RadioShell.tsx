"use client";

import dynamic from "next/dynamic";
import { RadioProvider } from "@/components/RadioProvider";
import PlasmaCursor from "@/components/PlasmaCursor";
import EntryGate from "@/components/EntryGate";
import TelemetryHud from "@/components/TelemetryHud";
import RecruiterDrawer from "@/components/RecruiterDrawer";

const CosmicCanvas = dynamic(() => import("@/components/CosmicCanvas"), {
  ssr: false,
});

export default function RadioShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RadioProvider>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <CosmicCanvas />
      <div className="crt-overlay" aria-hidden="true" />
      <PlasmaCursor />
      <EntryGate />
      <TelemetryHud />
      <RecruiterDrawer />
      <main id="main-content" className="relative z-10 min-h-screen">
        {children}
      </main>
    </RadioProvider>
  );
}
