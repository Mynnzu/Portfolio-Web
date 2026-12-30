import * as THREE from "three";

export type TextParticleOptions = {
  fontSize?: number;
  lineHeight?: number;
  scale?: number;
  step?: number;
  scatterRadius?: number;
  includeGridLines?: boolean;
};

/**
 * Samples crisp display text into a GPU-ready BufferGeometry with both
 * target (registered) and scattered 3D positions.
 */
export function createTextParticleGeometry(
  lines: string[],
  options: TextParticleOptions = {}
): THREE.BufferGeometry {
  const {
    fontSize = 110,
    lineHeight = 1.15,
    scale = 0.0115,
    step = 3,
    scatterRadius = 8.5,
    includeGridLines = false,
  } = options;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.BufferGeometry();

  const fontSpec = `600 ${fontSize}px "Space Grotesk", system-ui, -apple-system, sans-serif`;
  ctx.font = fontSpec;

  const maxWidth = Math.max(
    ...lines.map((line) => Math.ceil(ctx.measureText(line).width)),
    200
  );
  const padX = 36;
  const padY = 36;
  const linePx = Math.ceil(fontSize * lineHeight);
  const width = maxWidth + padX * 2;
  const height = lines.length * linePx + padY * 2;

  canvas.width = width;
  canvas.height = height;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#ffffff";
  ctx.font = fontSpec;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  lines.forEach((line, idx) => {
    const y = padY + linePx * (idx + 0.5);
    ctx.fillText(line, width / 2, y);
  });

  const { data } = ctx.getImageData(0, 0, width, height);

  const positions: number[] = [];
  const scatters: number[] = [];
  const sizes: number[] = [];
  const seeds: number[] = [];

  const pushParticle = (x: number, y: number, z: number, size: number) => {
    positions.push(x, y, z);

    // Spherical/orbital scatter cloud for smooth registration morph
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const radius = scatterRadius * (0.45 + Math.random() * 0.75);
    scatters.push(
      x + Math.sin(phi) * Math.cos(theta) * radius,
      y + Math.sin(phi) * Math.sin(theta) * radius * 0.65,
      z + Math.cos(phi) * radius * 0.8
    );

    sizes.push(size);
    seeds.push(Math.random());
  };

  for (let py = 0; py < height; py += step) {
    for (let px = 0; px < width; px += step) {
      const alpha = data[(py * width + px) * 4 + 3];
      if (alpha > 85) {
        const jitterX = (Math.random() - 0.5) * 0.75;
        const jitterY = (Math.random() - 0.5) * 0.75;
        const x = (px + jitterX - width / 2) * scale;
        const y = -(py + jitterY - height / 2) * scale;
        const z = (Math.random() - 0.5) * 0.14;
        const size = 0.85 + (alpha / 255) * 0.7;
        pushParticle(x, y, z, size);
      }
    }
  }

  // Optional architectural baseline/column guide dots for /craft (/grid tribute)
  if (includeGridLines) {
    const halfW = (width / 2) * scale * 1.06;
    const halfH = (height / 2) * scale * 1.15;
    const cols = 4;
    const rows = lines.length + 1;

    for (let c = 0; c <= cols; c++) {
      const gx = -halfW + (c / cols) * halfW * 2;
      for (let i = 0; i <= 26; i++) {
        const gy = -halfH + (i / 26) * halfH * 2;
        pushParticle(gx, gy, -0.25, 0.52);
      }
    }

    for (let r = 0; r <= rows; r++) {
      const gy = -halfH + (r / rows) * halfH * 2;
      for (let i = 0; i <= 44; i++) {
        const gx = -halfW + (i / 44) * halfW * 2;
        pushParticle(gx, gy, -0.25, 0.52);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setAttribute(
    "aScatter",
    new THREE.Float32BufferAttribute(scatters, 3)
  );
  geometry.setAttribute("aSize", new THREE.Float32BufferAttribute(sizes, 1));
  geometry.setAttribute("aSeed", new THREE.Float32BufferAttribute(seeds, 1));

  return geometry;
}
