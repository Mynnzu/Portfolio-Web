import * as THREE from "three";

// Kuala Lumpur anchor: 3.1390° N, 101.6869° E
const KL_LON = 101.6869;
const KL_LAT = 3.139;
const GEO_SCALE = 0.82; // degrees to Three.js world units

type LonLat = [number, number];

function project([lon, lat]: LonLat): [number, number] {
  const cosLat = Math.cos((KL_LAT * Math.PI) / 180);
  return [(lon - KL_LON) * cosLat * GEO_SCALE, (lat - KL_LAT) * GEO_SCALE];
}

// Accurate simplified geographic polygons (longitude, latitude)
const PENINSULAR_MALAYSIA: LonLat[] = [
  [100.12, 6.45],
  [100.28, 6.68],
  [100.65, 6.52],
  [101.08, 6.18],
  [101.58, 5.88],
  [102.08, 6.23],
  [102.38, 6.14],
  [102.85, 5.65],
  [103.18, 5.32],
  [103.42, 4.78],
  [103.44, 4.18],
  [103.36, 3.80],
  [103.44, 3.45],
  [103.52, 2.85],
  [103.85, 2.45],
  [104.22, 1.92],
  [104.28, 1.38],
  [103.95, 1.32],
  [103.52, 1.26],
  [103.22, 1.56],
  [102.75, 1.88],
  [102.25, 2.18],
  [101.78, 2.52],
  [101.42, 2.82],
  [101.32, 3.18],
  [101.08, 3.68],
  [100.78, 4.02],
  [100.58, 4.45],
  [100.42, 4.92],
  [100.32, 5.42],
  [100.34, 5.86],
  [100.12, 6.45],
];

const EAST_MALAYSIA_BORNEO: LonLat[] = [
  [109.65, 2.02],
  [110.35, 1.65],
  [111.15, 1.85],
  [111.35, 2.68],
  [112.15, 2.95],
  [113.05, 3.20],
  [113.95, 4.35],
  [114.95, 4.95],
  [115.65, 5.25],
  [116.08, 5.98],
  [116.82, 6.95],
  [117.55, 6.62],
  [118.12, 5.85],
  [119.15, 5.25],
  [118.62, 4.48],
  [117.85, 4.22],
  [116.85, 4.35],
  [115.72, 4.28],
  [115.18, 3.62],
  [114.55, 2.85],
  [113.85, 2.12],
  [112.92, 1.55],
  [111.82, 1.22],
  [110.55, 0.95],
  [109.65, 2.02],
];

const SUMATRA_COAST: LonLat[] = [
  [95.32, 5.55],
  [97.45, 5.18],
  [98.68, 3.92],
  [99.85, 3.05],
  [101.25, 1.98],
  [102.62, 1.12],
  [103.52, 0.15],
  [104.35, -1.05],
  [105.62, -2.55],
  [105.85, -5.45],
  [104.25, -5.75],
  [102.35, -3.85],
  [100.35, -1.05],
  [98.75, 1.45],
  [96.85, 3.65],
  [95.32, 5.55],
];

const THAILAND_SOUTH: LonLat[] = [
  [98.45, 9.85],
  [99.85, 9.52],
  [100.12, 8.25],
  [100.55, 7.22],
  [101.25, 6.85],
  [102.08, 6.23],
  [101.08, 6.18],
  [100.12, 6.45],
  [99.65, 7.25],
  [98.95, 8.05],
  [98.35, 8.85],
  [98.45, 9.85],
];

const JAVA_COAST: LonLat[] = [
  [105.85, -6.15],
  [107.65, -6.32],
  [109.45, -6.82],
  [111.55, -6.78],
  [113.85, -7.72],
  [114.35, -8.45],
  [111.25, -8.25],
  [108.45, -7.75],
  [106.25, -7.12],
  [105.85, -6.15],
];

const BORNEO_SOUTH: LonLat[] = [
  [109.65, 2.02],
  [108.95, 0.85],
  [109.95, -1.45],
  [111.75, -3.25],
  [114.55, -3.85],
  [116.25, -3.25],
  [117.55, -0.55],
  [118.95, 1.05],
  [117.85, 4.22],
];

export type MalaysiaSceneGeometries = {
  particles: THREE.BufferGeometry;
  graticule: THREE.BufferGeometry;
};

/**
 * Generates glowing particle coastlines for Southeast Asia + Malaysia,
 * 3D Titiwangsa/Kuala Lumpur topographic contour rings, and a subtle
 * orbital lat/lon graticule centered on Kuala Lumpur (3.14° N, 101.69° E).
 */
export function createMalaysiaGeoGeometries(): MalaysiaSceneGeometries {
  const positions: number[] = [];
  const sizes: number[] = [];
  const highlights: number[] = [];
  const seeds: number[] = [];

  const samplePolyline = (
    pts: LonLat[],
    spacing: number,
    highlight: number,
    baseZ: number,
    size: number
  ) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = project(pts[i]);
      const [x2, y2] = project(pts[i + 1]);
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const steps = Math.max(2, Math.ceil(dist / spacing));
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t;
        positions.push(
          x + (Math.random() - 0.5) * 0.025,
          y + (Math.random() - 0.5) * 0.025,
          baseZ + (Math.random() - 0.5) * 0.04
        );
        sizes.push(size);
        highlights.push(highlight);
        seeds.push(Math.random());
      }
    }
  };

  // Highlighted Malaysia coastlines (dense, luminous)
  samplePolyline(PENINSULAR_MALAYSIA, 0.045, 0.92, 0.14, 1.35);
  samplePolyline(EAST_MALAYSIA_BORNEO, 0.06, 0.85, 0.1, 1.2);

  // Subtle regional context landmasses
  samplePolyline(SUMATRA_COAST, 0.12, 0.25, 0.0, 0.95);
  samplePolyline(THAILAND_SOUTH, 0.11, 0.28, 0.0, 0.95);
  samplePolyline(JAVA_COAST, 0.14, 0.2, 0.0, 0.85);
  samplePolyline(BORNEO_SOUTH, 0.14, 0.22, 0.0, 0.85);

  // Interior Peninsular Malaysia & Titiwangsa Mountain Spine particle scatter
  const titiwangsaSpine: LonLat[] = [
    [101.28, 5.75],
    [101.42, 5.15],
    [101.52, 4.55],
    [101.72, 3.85],
    [101.82, 3.35],
    [101.95, 2.95],
    [102.25, 2.45],
  ];
  for (let i = 0; i < titiwangsaSpine.length - 1; i++) {
    const [x1, y1] = project(titiwangsaSpine[i]);
    const [x2, y2] = project(titiwangsaSpine[i + 1]);
    for (let s = 0; s < 38; s++) {
      const t = s / 38;
      const spread = (Math.random() - 0.5) * 0.45;
      const bx = x1 + (x2 - x1) * t + spread;
      const by = y1 + (y2 - y1) * t + (Math.random() - 0.5) * 0.25;
      const ridgeHeight = 0.28 + (1 - Math.abs(spread) * 2) * 0.48;
      positions.push(bx, by, ridgeHeight);
      sizes.push(1.0 + Math.random() * 0.45);
      highlights.push(0.55 + ridgeHeight * 0.4);
      seeds.push(Math.random());
    }
  }

  // Concentric 3D topographic contour rings around Kuala Lumpur (0, 0)
  for (let ring = 1; ring <= 9; ring++) {
    const radius = ring * 0.14;
    const count = 24 + ring * 10;
    const elevation = Math.exp(-ring * 0.22) * 0.72;
    for (let j = 0; j < count; j++) {
      const angle = (j / count) * Math.PI * 2;
      const warp =
        1 +
        0.16 * Math.sin(angle * 3 + ring) +
        0.09 * Math.cos(angle * 5 - ring * 0.7);
      const x = Math.cos(angle) * radius * warp;
      const y = Math.sin(angle) * radius * warp;
      positions.push(x, y, elevation);
      sizes.push(ring <= 3 ? 1.35 : 0.95);
      highlights.push(ring <= 2 ? 1.0 : 0.65);
      seeds.push(Math.random());
    }
  }

  // Bright Kuala Lumpur vertical telemetry beacon pillar at (0, 0)
  for (let k = 0; k < 28; k++) {
    const z = (k / 28) * 1.15;
    positions.push(
      (Math.random() - 0.5) * 0.02,
      (Math.random() - 0.5) * 0.02,
      z
    );
    sizes.push(1.65 - (k / 28) * 0.6);
    highlights.push(1.0);
    seeds.push(Math.random());
  }

  const particles = new THREE.BufferGeometry();
  particles.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  particles.setAttribute("aSize", new THREE.Float32BufferAttribute(sizes, 1));
  particles.setAttribute(
    "aHighlight",
    new THREE.Float32BufferAttribute(highlights, 1)
  );
  particles.setAttribute("aSeed", new THREE.Float32BufferAttribute(seeds, 1));

  // Delicate orbital latitude/longitude graticule lines
  const gridVerts: number[] = [];
  const minLon = 92;
  const maxLon = 122;
  const minLat = -10;
  const maxLat = 12;

  for (let lon = minLon; lon <= maxLon; lon += 3) {
    const [x1, y1] = project([lon, minLat]);
    const [x2, y2] = project([lon, maxLat]);
    gridVerts.push(x1, y1, -0.05, x2, y2, -0.05);
  }
  for (let lat = minLat; lat <= maxLat; lat += 3) {
    const [x1, y1] = project([minLon, lat]);
    const [x2, y2] = project([maxLon, lat]);
    gridVerts.push(x1, y1, -0.05, x2, y2, -0.05);
  }

  const graticule = new THREE.BufferGeometry();
  graticule.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(gridVerts, 3)
  );

  return { particles, graticule };
}
