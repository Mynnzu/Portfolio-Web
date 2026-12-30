"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useRadio } from "@/components/RadioProvider";
import {
  AMBIENT_FRAGMENT,
  AMBIENT_VERTEX,
  GEO_FRAGMENT,
  GEO_VERTEX,
  PULSE_RING_FRAGMENT,
  PULSE_RING_VERTEX,
  TEXT_PARTICLE_FRAGMENT,
  TEXT_PARTICLE_VERTEX,
} from "@/lib/webgl/shaders";
import { createTextParticleGeometry } from "@/lib/webgl/samplers";
import { createMalaysiaGeoGeometries } from "@/lib/webgl/malaysiaGeo";

const TUNNEL_SPAN = 64;

export default function CosmicCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const {
    station,
    gatePhase,
    activeWorkIndex,
    scrollTargetRef,
    tuneFlashRef,
    transmitPulseRef,
  } = useRadio();

  // Keep reactive props in refs so the single WebGL loop never restarts on route change
  const stationRef = useRef(station.id);
  const gatePhaseRef = useRef(gatePhase);
  const workIndexRef = useRef(activeWorkIndex);

  useEffect(() => {
    stationRef.current = station.id;
  }, [station.id]);

  useEffect(() => {
    gatePhaseRef.current = gatePhase;
  }, [gatePhase]);

  useEffect(() => {
    workIndexRef.current = activeWorkIndex;
  }, [activeWorkIndex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    let reducedMotion = reducedMotionQuery.matches ? 1 : 0;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches ? 1 : 0;
    };
    reducedMotionQuery.addEventListener("change", onMotionChange);

    const isMobileInit =
      window.innerWidth < 768 ||
      window.matchMedia("(pointer: coarse)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobileInit,
        alpha: false,
        powerPreference: isMobileInit ? "default" : "high-performance",
      });
    } catch {
      // Graceful fallback when WebGL is unavailable
      return () => {
        reducedMotionQuery.removeEventListener("change", onMotionChange);
      };
    }

    const dpr = Math.min(
      window.devicePixelRatio || 1,
      isMobileInit ? 1.5 : 2
    );
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x050507, 1);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      140
    );
    camera.position.set(0, 0, isMobileInit ? 12.2 : 10);

    const disposables: { dispose: () => void }[] = [];

    // -------------------------------------------------------------------------
    // 1. Ambient Cosmic Bokeh Starfield (adaptive count for smooth mobile FPS)
    // -------------------------------------------------------------------------
    const starCount = isMobileInit ? 950 : 2200;
    const starPos = new Float32Array(starCount * 3);
    const starSize = new Float32Array(starCount);
    const starSeed = new Float32Array(starCount);
    const starCol = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 44;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 30;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
      starSize[i] = 0.65 + Math.pow(Math.random(), 2.2) * 2.1;
      starSeed[i] = Math.random();

      const violetTint = Math.random() > 0.72;
      if (violetTint) {
        starCol[i * 3] = 0.66;
        starCol[i * 3 + 1] = 0.6;
        starCol[i * 3 + 2] = 0.98;
      } else {
        const lum = 0.72 + Math.random() * 0.28;
        starCol[i * 3] = lum;
        starCol[i * 3 + 1] = lum;
        starCol[i * 3 + 2] = Math.min(1, lum * 1.05);
      }
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("aSize", new THREE.BufferAttribute(starSize, 1));
    starGeo.setAttribute("aSeed", new THREE.BufferAttribute(starSeed, 1));
    starGeo.setAttribute("aColor", new THREE.BufferAttribute(starCol, 3));

    const starMat = new THREE.ShaderMaterial({
      vertexShader: AMBIENT_VERTEX,
      fragmentShader: AMBIENT_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uTravelZ: { value: 0 },
        uTuneFlash: { value: 0 },
        uReducedMotion: { value: reducedMotion },
      },
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);
    disposables.push(starGeo, starMat);

    // Helper for creating shimmering particle text meshes
    const makeTextMesh = (
      lines: string[],
      opts: Parameters<typeof createTextParticleGeometry>[1],
      tintHex = 0xdad4ff
    ) => {
      const geo = createTextParticleGeometry(lines, opts);
      const mat = new THREE.ShaderMaterial({
        vertexShader: TEXT_PARTICLE_VERTEX,
        fragmentShader: TEXT_PARTICLE_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: dpr },
          uMorph: { value: 1 },
          uOpacity: { value: 0 },
          uGlitch: { value: 0 },
          uReducedMotion: { value: reducedMotion },
          uFocusDistance: { value: 9.8 },
          uTint: { value: new THREE.Color(tintHex) },
        },
      });
      const pts = new THREE.Points(geo, mat);
      disposables.push(geo, mat);
      return { pts, mat };
    };

    // -------------------------------------------------------------------------
    // 2. Entry Gate & Intro Particle Wordmarks
    // -------------------------------------------------------------------------
    const sampleStep = isMobileInit ? 4 : 3;

    const gateWord = makeTextMesh(["muhaimin"], {
      fontSize: 120,
      scale: 0.0115,
      step: sampleStep,
      scatterRadius: 7,
    });
    gateWord.pts.position.set(0, 0.72, 0.2);
    scene.add(gateWord.pts);

    const introWord = makeTextMesh(["You tuned in."], {
      fontSize: 88,
      scale: 0.0105,
      step: sampleStep,
      scatterRadius: 6,
    });
    introWord.pts.position.set(0, 0.25, 0.2);
    scene.add(introWord.pts);

    // -------------------------------------------------------------------------
    // 3. Home Z-Axis Tunnel Group (Cutimate + DeenSeek + Aura + Signals)
    // -------------------------------------------------------------------------
    const tunnelGroup = new THREE.Group();
    scene.add(tunnelGroup);

    const xStagger = isMobileInit ? 0 : 1.2;

    const cutimateWord = makeTextMesh(
      ["Cutimate"],
      { fontSize: 112, scale: 0.0105, step: sampleStep, scatterRadius: 5 },
      0xd8d2ff
    );
    cutimateWord.pts.position.set(-xStagger, 0.55, -24.32);
    tunnelGroup.add(cutimateWord.pts);

    const deenseekWord = makeTextMesh(
      ["DeenSeek"],
      { fontSize: 112, scale: 0.0105, step: sampleStep, scatterRadius: 5 },
      0xd4c6ff
    );
    deenseekWord.pts.position.set(xStagger, 0.55, -36.48);
    tunnelGroup.add(deenseekWord.pts);

    const auraWord = makeTextMesh(
      ["Aura"],
      { fontSize: 124, scale: 0.0112, step: sampleStep, scatterRadius: 5 },
      0xe0d7ff
    );
    auraWord.pts.position.set(0, 0.55, -48.64);
    tunnelGroup.add(auraWord.pts);

    const closingWord = makeTextMesh(
      ["muhaimin.dev"],
      { fontSize: 90, scale: 0.0102, step: sampleStep, scatterRadius: 5 },
      0xcfc4ff
    );
    closingWord.pts.position.set(0, 0.72, -60.8);
    tunnelGroup.add(closingWord.pts);

    const tunnelWords = [cutimateWord, deenseekWord, auraWord, closingWord];

    // -------------------------------------------------------------------------
    // 4. /craft Station — Scroll-to-Register Particle Typography + Grid Lines
    // -------------------------------------------------------------------------
    const craftQuote = makeTextMesh(
      ["Build systems that", "feel effortless;", "every detail is a signal."],
      {
        fontSize: 64,
        lineHeight: 1.22,
        scale: 0.0092,
        step: sampleStep,
        scatterRadius: 8.8,
        includeGridLines: true,
      },
      0xd9d2ff
    );
    craftQuote.pts.position.set(0, 0.95, 0.2);
    scene.add(craftQuote.pts);

    // Responsive 3D wordmark fitting so narrow portrait phones never clip text
    const applyResponsiveWordScales = (viewportW: number, viewportH: number) => {
      const aspect = viewportW / Math.max(viewportH, 1);
      const mobile = viewportW < 768;
      const camZ = mobile ? 12.2 : 10.0;
      const visibleHeight = 2 * Math.tan((48 * Math.PI) / 360) * camZ;
      const visibleWidth = visibleHeight * aspect;

      // Fit wide wordmarks comfortably inside ~82% of viewport width
      const wordScale = Math.min(1, (visibleWidth * 0.82) / 7.8);
      const quoteScale = Math.min(1, (visibleWidth * 0.84) / 8.8);

      gateWord.pts.scale.setScalar(wordScale);
      introWord.pts.scale.setScalar(wordScale);
      cutimateWord.pts.scale.setScalar(wordScale);
      deenseekWord.pts.scale.setScalar(wordScale);
      auraWord.pts.scale.setScalar(Math.min(1, wordScale * 1.08));
      closingWord.pts.scale.setScalar(wordScale);
      craftQuote.pts.scale.setScalar(quoteScale);
    };
    applyResponsiveWordScales(window.innerWidth, window.innerHeight);

    // -------------------------------------------------------------------------
    // 5. /malaysia Station — Orbital Descent to Kuala Lumpur
    // -------------------------------------------------------------------------
    const malaysiaGroup = new THREE.Group();
    const malaysiaGeos = createMalaysiaGeoGeometries();

    const malaysiaMat = new THREE.ShaderMaterial({
      vertexShader: GEO_VERTEX,
      fragmentShader: GEO_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uOpacity: { value: 0 },
        uDescent: { value: 0 },
      },
    });
    const malaysiaPoints = new THREE.Points(
      malaysiaGeos.particles,
      malaysiaMat
    );
    malaysiaGroup.add(malaysiaPoints);

    const graticuleMat = new THREE.LineBasicMaterial({
      color: 0x8b7aff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const graticuleLines = new THREE.LineSegments(
      malaysiaGeos.graticule,
      graticuleMat
    );
    malaysiaGroup.add(graticuleLines);
    scene.add(malaysiaGroup);
    disposables.push(
      malaysiaGeos.particles,
      malaysiaGeos.graticule,
      malaysiaMat,
      graticuleMat
    );

    // -------------------------------------------------------------------------
    // 6. /work & /signal Station — Concentric Signal Ripple Rings
    // -------------------------------------------------------------------------
    const ringCount = 6;
    const ptsPerRing = 120;
    const totalRingPts = ringCount * ptsPerRing;
    const rPos = new Float32Array(totalRingPts * 3);
    const rAngle = new Float32Array(totalRingPts);
    const rRing = new Float32Array(totalRingPts);
    const rSeed = new Float32Array(totalRingPts);

    let ri = 0;
    for (let r = 0; r < ringCount; r++) {
      for (let p = 0; p < ptsPerRing; p++) {
        rPos[ri * 3] = 0;
        rPos[ri * 3 + 1] = 0;
        rPos[ri * 3 + 2] = 0;
        rAngle[ri] = (p / ptsPerRing) * Math.PI * 2;
        rRing[ri] = r;
        rSeed[ri] = Math.random();
        ri++;
      }
    }

    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute("position", new THREE.BufferAttribute(rPos, 3));
    pulseGeo.setAttribute("aAngle", new THREE.BufferAttribute(rAngle, 1));
    pulseGeo.setAttribute("aRing", new THREE.BufferAttribute(rRing, 1));
    pulseGeo.setAttribute("aSeed", new THREE.BufferAttribute(rSeed, 1));

    const pulseMat = new THREE.ShaderMaterial({
      vertexShader: PULSE_RING_VERTEX,
      fragmentShader: PULSE_RING_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uOpacity: { value: 0 },
        uTransmitPulse: { value: 0 },
      },
    });
    const pulsePoints = new THREE.Points(pulseGeo, pulseMat);
    pulsePoints.position.set(0, 0.1, -2.5);
    scene.add(pulsePoints);
    disposables.push(pulseGeo, pulseMat);

    // -------------------------------------------------------------------------
    // Pointer tracking & Resize
    // -------------------------------------------------------------------------
    const mouseTarget = new THREE.Vector2(0, 0);
    const mouseSmooth = new THREE.Vector2(0, 0);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      mouseTarget.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      mouseTarget.y = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let lastViewportW = window.innerWidth;
    let lastViewportH = window.innerHeight;

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);

      // Ignore minor mobile address-bar show/hide height changes so touch scrolling
      // never stalls the WebGL framebuffer mid-swipe.
      const mobile = w < 768;
      if (mobile && w === lastViewportW && Math.abs(h - lastViewportH) < 140) {
        return;
      }
      lastViewportW = w;
      lastViewportH = h;

      const nextDpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h);

      const stagger = mobile ? 0 : 1.2;
      cutimateWord.pts.position.x = -stagger;
      deenseekWord.pts.position.x = stagger;
      applyResponsiveWordScales(w, h);

      // Update pixel ratio uniforms
      starMat.uniforms.uPixelRatio.value = nextDpr;
      gateWord.mat.uniforms.uPixelRatio.value = nextDpr;
      introWord.mat.uniforms.uPixelRatio.value = nextDpr;
      craftQuote.mat.uniforms.uPixelRatio.value = nextDpr;
      malaysiaMat.uniforms.uPixelRatio.value = nextDpr;
      pulseMat.uniforms.uPixelRatio.value = nextDpr;
      tunnelWords.forEach((tw) => {
        tw.mat.uniforms.uPixelRatio.value = nextDpr;
      });
    };
    window.addEventListener("resize", onResize);

    // -------------------------------------------------------------------------
    // Main 60fps Animation Loop
    // -------------------------------------------------------------------------
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let smoothScroll = 0;
    let gateOpacity = gatePhaseRef.current === "gate" ? 1 : 0;
    let gateMorph = 1;
    let introOpacity = 0;
    let introMorph = 0;
    let homeOpacity = gatePhaseRef.current === "ready" ? 1 : 0;
    let craftOpacity = 0;
    let malaysiaOpacity = 0;
    let pulseOpacity = 0;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const phase = gatePhaseRef.current;
      const st = stationRef.current;
      const mobile = window.innerWidth < 768;

      // Smooth pointer & scroll interpolation
      mouseSmooth.x = lerp(mouseSmooth.x, mouseTarget.x, Math.min(1, dt * 4.5));
      mouseSmooth.y = lerp(mouseSmooth.y, mouseTarget.y, Math.min(1, dt * 4.5));

      const targetScroll = scrollTargetRef.current;
      const scrollEase = st === "craft" ? 9.5 : 6.5;
      smoothScroll = lerp(smoothScroll, targetScroll, Math.min(1, dt * scrollEase));

      // Decay station-tuning flash & transmit pulse
      tuneFlashRef.current = Math.max(0, tuneFlashRef.current - dt * 2.6);
      transmitPulseRef.current = Math.max(
        0,
        transmitPulseRef.current - dt * 0.9
      );

      // Gentle camera parallax
      const baseCamZ = mobile ? 12.2 : 10.0;
      const camParallax = reducedMotion || mobile ? 0 : 0.42;
      camera.position.x = lerp(
        camera.position.x,
        mouseSmooth.x * camParallax,
        Math.min(1, dt * 4)
      );
      camera.position.y = lerp(
        camera.position.y,
        mouseSmooth.y * camParallax * 0.65,
        Math.min(1, dt * 4)
      );
      camera.position.z = lerp(camera.position.z, baseCamZ, Math.min(1, dt * 4));
      camera.lookAt(0, 0, 0);

      // 1. Ambient Starfield
      starMat.uniforms.uTime.value = elapsed;
      starMat.uniforms.uTravelZ.value =
        st === "home" && phase === "ready" ? smoothScroll * 46 : elapsed * 0.15;
      starMat.uniforms.uTuneFlash.value = tuneFlashRef.current;
      starMat.uniforms.uReducedMotion.value = reducedMotion;

      // 2. Entry Gate & Intro Wordmarks
      const wantGate = phase === "gate";
      const wantIntro = phase === "intro";
      gateOpacity = lerp(gateOpacity, wantGate ? 1 : 0, Math.min(1, dt * 5));
      gateMorph = lerp(gateMorph, wantGate ? 1 : 0.05, Math.min(1, dt * 3.5));
      gateWord.pts.visible = gateOpacity > 0.01;
      gateWord.mat.uniforms.uTime.value = elapsed;
      gateWord.mat.uniforms.uOpacity.value = gateOpacity;
      gateWord.mat.uniforms.uMorph.value = gateMorph;
      gateWord.mat.uniforms.uGlitch.value =
        tuneFlashRef.current * 0.6 +
        (Math.sin(elapsed * 2.3) > 0.96 ? 0.22 : 0);
      gateWord.mat.uniforms.uReducedMotion.value = reducedMotion;

      introOpacity = lerp(introOpacity, wantIntro ? 1 : 0, Math.min(1, dt * 5));
      introMorph = lerp(introMorph, wantIntro ? 1 : 0.1, Math.min(1, dt * 4));
      introWord.pts.visible = introOpacity > 0.01;
      introWord.mat.uniforms.uTime.value = elapsed;
      introWord.mat.uniforms.uOpacity.value = introOpacity;
      introWord.mat.uniforms.uMorph.value = introMorph;
      introWord.mat.uniforms.uGlitch.value = wantIntro ? 0.14 : 0;
      introWord.mat.uniforms.uReducedMotion.value = reducedMotion;

      // 3. Home Z-Axis Tunnel
      const wantHome = phase === "ready" && st === "home";
      homeOpacity = lerp(homeOpacity, wantHome ? 1 : 0, Math.min(1, dt * 5));
      tunnelGroup.visible = homeOpacity > 0.01;
      if (tunnelGroup.visible) {
        tunnelGroup.position.z = smoothScroll * TUNNEL_SPAN;

        // Per-landmark Z-proximity opacity envelopes prevent distant landmarks
        // from bleeding through the active depth stop.
        const envelope = (center: number, halfWidth: number) => {
          const d = Math.abs(smoothScroll - center);
          if (d >= halfWidth) return 0;
          const n = 1 - d / halfWidth;
          return n * n * (3 - 2 * n);
        };

        const wordOpacities = [
          envelope(0.38, 0.125), // Cutimate (0 at Depth 0 Hero & Depth 1 About)
          envelope(0.57, 0.125), // DeenSeek
          envelope(0.76, 0.125), // Aura
          Math.max(0, Math.min(1, (smoothScroll - 0.84) / 0.1)), // Closing muhaimin.dev
        ];

        tunnelWords.forEach((tw, idx) => {
          const op = homeOpacity * wordOpacities[idx];
          tw.pts.visible = op > 0.008;
          if (!tw.pts.visible) return;
          tw.mat.uniforms.uTime.value = elapsed;
          tw.mat.uniforms.uOpacity.value = op;
          tw.mat.uniforms.uMorph.value = 1.0;
          tw.mat.uniforms.uGlitch.value = tuneFlashRef.current * 0.5;
          tw.mat.uniforms.uReducedMotion.value = reducedMotion;
          tw.mat.uniforms.uFocusDistance.value = baseCamZ - 0.2;
        });
      }

      // 4. /craft Scroll-to-Register Particle Quote
      // Driven by Phase 1 stage progress (0..1+) independent of accordion height:
      // 0.00 -> 0.62: smooth S-curve particle registration (0% -> 100%)
      // 0.62 -> 0.76: calm hold at crisp 100% locked grid
      // 0.76 -> 1.00: smooth depth glide + fade to 0.0 before Journey enters
      const wantCraft = phase === "ready" && st === "craft";
      const smoothstep = (edge0: number, edge1: number, x: number) => {
        const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
        return t * t * (3 - 2 * t);
      };
      const regVal = smoothstep(0.0, 0.62, smoothScroll);
      const exitT = smoothstep(0.76, 1.0, smoothScroll);
      const targetCraftOpacity = wantCraft ? 1 - exitT : 0;
      craftOpacity = lerp(
        craftOpacity,
        targetCraftOpacity,
        Math.min(1, dt * 8.5)
      );
      craftQuote.pts.visible = craftOpacity > 0.006;
      if (craftQuote.pts.visible) {
        craftQuote.mat.uniforms.uTime.value = elapsed;
        craftQuote.mat.uniforms.uMorph.value = regVal;
        craftQuote.mat.uniforms.uOpacity.value = craftOpacity;
        craftQuote.mat.uniforms.uGlitch.value = tuneFlashRef.current * 0.45;
        craftQuote.mat.uniforms.uReducedMotion.value = reducedMotion;
        craftQuote.mat.uniforms.uFocusDistance.value = baseCamZ - 0.2;
        // Glide softly forward into bokeh & slightly upward as Journey reveals
        craftQuote.pts.position.y = 0.95 + exitT * 1.15;
        craftQuote.pts.position.z = 0.2 + exitT * 3.8;
      }

      // 5. /malaysia Orbital Descent Scene
      const wantMalaysia = phase === "ready" && st === "malaysia";
      malaysiaOpacity = lerp(
        malaysiaOpacity,
        wantMalaysia ? 1 : 0,
        Math.min(1, dt * 4.5)
      );
      malaysiaGroup.visible = malaysiaOpacity > 0.01;
      if (malaysiaGroup.visible) {
        const d = Math.max(0, Math.min(1, smoothScroll));
        const easeD = d * d * (3 - 2 * d);

        malaysiaMat.uniforms.uTime.value = elapsed;
        malaysiaMat.uniforms.uOpacity.value = malaysiaOpacity;
        malaysiaMat.uniforms.uDescent.value = easeD;
        graticuleMat.opacity = malaysiaOpacity * (0.14 - easeD * 0.05);

        // Orbit (scale 0.85, flat) -> Peninsular Approach -> Kuala Lumpur 3D Contour Tilt (scale 3.6)
        const baseScale = mobile ? 0.65 : 0.88;
        const sc = lerp(baseScale, baseScale * 3.85, easeD);
        malaysiaGroup.scale.setScalar(sc);
        malaysiaGroup.rotation.x = lerp(-0.18, -1.06, easeD) + mouseSmooth.y * 0.06;
        malaysiaGroup.rotation.z =
          lerp(-0.04, 0.34, easeD) + mouseSmooth.x * 0.08;
        malaysiaGroup.position.set(
          0,
          lerp(-0.35, -0.55, easeD),
          lerp(-5.5, 2.2, easeD)
        );
      }

      // 6. /work & /signal Pulse Rings
      const wantPulse =
        phase === "ready" && (st === "work" || st === "signal");
      pulseOpacity = lerp(
        pulseOpacity,
        wantPulse ? (st === "signal" ? 0.88 : 0.52) : 0,
        Math.min(1, dt * 4.5)
      );
      pulsePoints.visible = pulseOpacity > 0.01;
      if (pulsePoints.visible) {
        pulseMat.uniforms.uTime.value = elapsed;
        pulseMat.uniforms.uOpacity.value = pulseOpacity;
        pulseMat.uniforms.uTransmitPulse.value =
          transmitPulseRef.current + (st === "work" ? tuneFlashRef.current * 0.35 : 0);
        pulsePoints.position.x = lerp(
          pulsePoints.position.x,
          st === "work" && !mobile ? 1.8 : 0,
          Math.min(1, dt * 4)
        );
        pulsePoints.rotation.x =
          st === "work" ? 0.65 + workIndexRef.current * 0.16 : 0.25;
        pulsePoints.rotation.y =
          mouseSmooth.x * 0.18 + (st === "work" ? workIndexRef.current * 0.3 : 0);
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      reducedMotionQuery.removeEventListener("change", onMotionChange);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollTargetRef, transmitPulseRef, tuneFlashRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050507]"
    />
  );
}
