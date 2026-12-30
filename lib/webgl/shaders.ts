export const AMBIENT_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uTravelZ;
  uniform float uTuneFlash;
  uniform float uReducedMotion;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vBlur;

  void main() {
    vec3 pos = position;

    // Wrap particles endlessly along Z as user travels forward in the tunnel
    float depthSpan = 90.0;
    float drift = uReducedMotion > 0.5 ? 0.0 : uTime * (0.18 + aSeed * 0.25);
    pos.z = mod(pos.z + uTravelZ + drift + depthSpan * 0.5, depthSpan) - depthSpan * 0.5;

    // Subtle organic sway
    float sway = uReducedMotion > 0.5 ? 0.0 : 0.22;
    pos.x += sin(uTime * 0.25 + aSeed * 18.0) * sway;
    pos.y += cos(uTime * 0.21 + aSeed * 14.0) * sway;

    // Radial streak outward slightly during station tuning
    pos.xy *= 1.0 + uTuneFlash * 0.14;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPosition.z, 0.5);

    // Camera depth-of-field bokeh: particles close or far expand & soften
    float focalDist = 18.0;
    float coc = abs(dist - focalDist) / 22.0;
    vBlur = clamp(coc, 0.0, 1.0);

    float bokehBoost = 1.0 + vBlur * 2.6;
    gl_PointSize = clamp((aSize * bokehBoost * uPixelRatio * 26.0) / dist, 1.2, 42.0);

    // Fade gently at near clip and deep horizon
    float nearFade = smoothstep(1.2, 6.0, dist);
    float farFade = 1.0 - smoothstep(32.0, 52.0, dist);
    vAlpha = nearFade * farFade * (0.28 + 0.42 * (1.0 - vBlur * 0.65));
    vColor = mix(aColor, vec3(0.62, 0.55, 1.0), uTuneFlash * 0.6);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const AMBIENT_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vBlur;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    // Crisp star core when focused, soft circular bokeh disc when defocused
    float sharp = smoothstep(0.5, 0.06, d);
    float bokeh = smoothstep(0.5, 0.28, d) * (0.65 + 0.35 * smoothstep(0.18, 0.42, d));
    float mask = mix(sharp, bokeh, vBlur);

    gl_FragColor = vec4(vColor, mask * vAlpha);
  }
`;

export const TEXT_PARTICLE_VERTEX = /* glsl */ `
  attribute vec3 aScatter;
  attribute float aSize;
  attribute float aSeed;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uMorph;       // 0.0 = scattered cloud, 1.0 = locked typography
  uniform float uOpacity;
  uniform float uGlitch;
  uniform float uReducedMotion;
  uniform float uFocusDistance;

  varying float vAlpha;
  varying float vBlur;
  varying float vChroma;

  void main() {
    float t = clamp(uMorph, 0.0, 1.0);
    // Smooth eased registration per particle with tiny staggered phase
    float stagger = clamp((t * 1.22) - aSeed * 0.22, 0.0, 1.0);
    float ease = stagger * stagger * (3.0 - 2.0 * stagger);

    vec3 pos = mix(aScatter, position, ease);

    // Swirl arc during morph transition
    float swirlAngle = (1.0 - ease) * (aSeed - 0.5) * 2.2;
    float cs = cos(swirlAngle);
    float sn = sin(swirlAngle);
    vec2 rotated = mat2(cs, -sn, sn, cs) * pos.xy;
    pos.xy = mix(rotated, pos.xy, ease);

    // Living shimmer even when locked
    float shimmer = uReducedMotion > 0.5 ? 0.0 : (0.015 + (1.0 - ease) * 0.09);
    pos.x += sin(uTime * 1.4 + aSeed * 25.0) * shimmer;
    pos.y += cos(uTime * 1.2 + aSeed * 19.0) * shimmer;

    // Brief horizontal glitch offset
    if (uGlitch > 0.01) {
      float band = step(0.65, fract(pos.y * 2.5 + uTime * 7.0));
      pos.x += band * (aSeed - 0.5) * uGlitch * 0.9;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPosition.z, 0.3);

    float coc = abs(dist - uFocusDistance) / 9.0;
    vBlur = clamp(coc + (1.0 - ease) * 0.45, 0.0, 1.0);
    vChroma = clamp(vBlur * 0.8 + uGlitch, 0.0, 1.0);

    float size = aSize * (1.0 + vBlur * 2.1);
    gl_PointSize = clamp((size * uPixelRatio * 23.0) / dist, 1.2, 32.0);

    float nearFade = smoothstep(0.9, 3.8, dist);
    float farFade = 1.0 - smoothstep(22.0, 36.0, dist);
    vAlpha = uOpacity * nearFade * farFade * (0.94 - vBlur * 0.38);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const TEXT_PARTICLE_FRAGMENT = /* glsl */ `
  uniform vec3 uTint;

  varying float vAlpha;
  varying float vBlur;
  varying float vChroma;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    // Subtle RGB chromatic fringe on defocused / glitching particle text
    float shift = 0.065 * vChroma;
    float r = smoothstep(0.5, 0.12, length(uv - vec2(shift, 0.0)));
    float g = smoothstep(0.5, 0.12, d);
    float b = smoothstep(0.5, 0.12, length(uv + vec2(shift, 0.0)));

    vec3 rgb = vec3(
      mix(g, r * 0.92, vChroma * 0.5),
      g,
      mix(g, b * 1.08, vChroma * 0.7)
    );
    rgb = mix(rgb, rgb * uTint, 0.45 + vChroma * 0.4);

    float mask = mix(g, smoothstep(0.5, 0.25, d) * 0.75, vBlur);
    gl_FragColor = vec4(rgb, mask * vAlpha);
  }
`;

export const GEO_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aHighlight;
  attribute float aSeed;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform float uDescent;

  varying float vAlpha;
  varying float vHighlight;

  void main() {
    vec3 pos = position;

    // Subtle pulse around Kuala Lumpur beacon (origin 0, 0)
    float distKL = length(pos.xy);
    float wave = sin(distKL * 3.2 - uTime * 2.4) * 0.5 + 0.5;
    float beaconBoost = exp(-distKL * 1.4) * wave * (0.4 + uDescent * 0.8);

    // Gentle elevation growth as camera descends into Malaysia
    pos.z *= 0.25 + uDescent * 1.15;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPosition.z, 0.5);

    float size = aSize * (1.0 + beaconBoost * 0.75);
    gl_PointSize = clamp((size * uPixelRatio * 22.0) / dist, 1.3, 24.0);

    vHighlight = clamp(aHighlight + beaconBoost * 0.65, 0.0, 1.0);
    float nearFade = smoothstep(0.6, 2.5, dist);
    vAlpha = uOpacity * nearFade * (0.28 + vHighlight * 0.72);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const GEO_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  varying float vHighlight;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float mask = smoothstep(0.5, 0.08, d);
    vec3 dimColor = vec3(0.42, 0.43, 0.52);
    vec3 malaysiaColor = vec3(0.95, 0.94, 1.0);
    vec3 klGlow = vec3(0.62, 0.53, 1.0);

    vec3 col = mix(dimColor, malaysiaColor, smoothstep(0.2, 0.8, vHighlight));
    col = mix(col, klGlow, smoothstep(0.82, 1.0, vHighlight));

    gl_FragColor = vec4(col, mask * vAlpha);
  }
`;

export const PULSE_RING_VERTEX = /* glsl */ `
  attribute float aAngle;
  attribute float aRing;
  attribute float aSeed;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform float uTransmitPulse;

  varying float vAlpha;
  varying float vGlow;

  void main() {
    float baseRadius = 1.6 + aRing * 1.45;
    float wave = sin(uTime * 0.9 - aRing * 1.1) * 0.18;
    float shock = uTransmitPulse * 3.8;
    float r = baseRadius + wave + shock * (0.4 + aRing * 0.25);

    vec3 pos = vec3(
      cos(aAngle + uTime * 0.05 * (mod(aRing, 2.0) == 0.0 ? 1.0 : -1.0)) * r,
      sin(aAngle + uTime * 0.05 * (mod(aRing, 2.0) == 0.0 ? 1.0 : -1.0)) * r,
      sin(aAngle * 3.0 + uTime * 0.6) * 0.25
    );

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPosition.z, 0.5);

    gl_PointSize = clamp((1.55 * uPixelRatio * 20.0) / dist, 1.2, 14.0);
    vGlow = clamp(uTransmitPulse + (1.0 - aRing / 6.0) * 0.35, 0.0, 1.0);
    vAlpha = uOpacity * (0.2 + 0.4 * (1.0 - aRing / 7.0) + uTransmitPulse * 0.5);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const PULSE_RING_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  varying float vGlow;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float mask = smoothstep(0.5, 0.08, d);
    vec3 col = mix(vec3(0.58, 0.52, 0.96), vec3(1.0), vGlow * 0.7);
    gl_FragColor = vec4(col, mask * vAlpha);
  }
`;
