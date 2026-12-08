export type FluidPresetId = 'aurora' | 'sunset' | 'emerald';

export interface FluidColorStop {
  r: number;
  g: number;
  b: number;
}

export interface FluidPreset {
  id: FluidPresetId;
  label: string;
  subtitle: string;
  swatch: string;
  palette: [FluidColorStop, FluidColorStop, FluidColorStop];
  background: [number, number, number];
}

export const FLUID_PRESETS: Record<FluidPresetId, FluidPreset> = {
  aurora: {
    id: 'aurora',
    label: '极光流影',
    subtitle: '电光靛 · 冰川青 · 玫紫流光',
    swatch: 'from-indigo-500 via-cyan-400 to-fuchsia-500',
    palette: [
      { r: 79, g: 70, b: 229 },
      { r: 6, g: 182, b: 212 },
      { r: 236, g: 72, b: 153 },
    ],
    background: [6, 8, 20],
  },
  sunset: {
    id: 'sunset',
    label: '霓虹落日',
    subtitle: '珊瑚橙 · 绯红 · 暮紫流霞',
    swatch: 'from-orange-500 via-rose-500 to-violet-600',
    palette: [
      { r: 249, g: 115, b: 22 },
      { r: 225, g: 29, b: 72 },
      { r: 139, g: 92, b: 246 },
    ],
    background: [12, 7, 18],
  },
  emerald: {
    id: 'emerald',
    label: '翡翠深海',
    subtitle: '翡翠青 · 天空蓝 · 深海靛',
    swatch: 'from-emerald-400 via-cyan-400 to-blue-600',
    palette: [
      { r: 16, g: 185, b: 129 },
      { r: 56, g: 189, b: 248 },
      { r: 59, g: 130, b: 246 },
    ],
    background: [5, 11, 18],
  },
};

export interface FluidConfig {
  cols: number;
  rows: number;
  velocityDissipation?: number;
  dyeDissipation?: number;
  vorticityStrength?: number;
  pressureIterations?: number;
}

/**
 * Pure 2D Stable Fluids (Navier-Stokes) simulation engine.
 * Designed for deterministic physics, zero external GPU dependencies,
 * and smooth 60fps interaction on both desktop and headless/mobile browsers.
 */
export class FluidSimulation {
  readonly cols: number;
  readonly rows: number;
  readonly size: number;

  u: Float32Array;
  v: Float32Array;
  uPrev: Float32Array;
  vPrev: Float32Array;

  r: Float32Array;
  g: Float32Array;
  b: Float32Array;
  rPrev: Float32Array;
  gPrev: Float32Array;
  bPrev: Float32Array;

  private p: Float32Array;
  private div: Float32Array;
  private curl: Float32Array;

  private velocityDissipation: number;
  private dyeDissipation: number;
  private vorticityStrength: number;
  private pressureIterations: number;

  presetId: FluidPresetId = 'aurora';
  private time = 0;

  constructor(config: FluidConfig) {
    this.cols = Math.max(16, Math.floor(config.cols));
    this.rows = Math.max(16, Math.floor(config.rows));
    this.size = this.cols * this.rows;

    this.velocityDissipation = config.velocityDissipation ?? 0.986;
    this.dyeDissipation = config.dyeDissipation ?? 0.984;
    this.vorticityStrength = config.vorticityStrength ?? 14;
    this.pressureIterations = config.pressureIterations ?? 12;

    this.u = new Float32Array(this.size);
    this.v = new Float32Array(this.size);
    this.uPrev = new Float32Array(this.size);
    this.vPrev = new Float32Array(this.size);

    this.r = new Float32Array(this.size);
    this.g = new Float32Array(this.size);
    this.b = new Float32Array(this.size);
    this.rPrev = new Float32Array(this.size);
    this.gPrev = new Float32Array(this.size);
    this.bPrev = new Float32Array(this.size);

    this.p = new Float32Array(this.size);
    this.div = new Float32Array(this.size);
    this.curl = new Float32Array(this.size);
  }

  private idx(x: number, y: number): number {
    return y * this.cols + x;
  }

  setPreset(presetId: FluidPresetId): void {
    this.presetId = presetId;
  }

  getPreset(): FluidPreset {
    return FLUID_PRESETS[this.presetId];
  }

  clear(): void {
    this.u.fill(0);
    this.v.fill(0);
    this.r.fill(0);
    this.g.fill(0);
    this.b.fill(0);
  }

  /**
   * Injects directional velocity and colored dye at normalized coordinates (0..1, 0..1).
   */
  addSplat(
    nx: number,
    ny: number,
    vx: number,
    vy: number,
    colorIndex = 0,
    radiusCells = 4.2,
    intensity = 1.0
  ): void {
    const cx = Math.max(1, Math.min(this.cols - 2, nx * (this.cols - 1)));
    const cy = Math.max(1, Math.min(this.rows - 2, ny * (this.rows - 1)));
    const preset = this.getPreset();
    const color = preset.palette[Math.abs(colorIndex) % preset.palette.length];

    const rSq = Math.max(1, radiusCells * radiusCells);
    const minX = Math.max(1, Math.floor(cx - radiusCells * 2));
    const maxX = Math.min(this.cols - 2, Math.ceil(cx + radiusCells * 2));
    const minY = Math.max(1, Math.floor(cy - radiusCells * 2));
    const maxY = Math.min(this.rows - 2, Math.ceil(cy + radiusCells * 2));

    for (let y = minY; y <= maxY; y++) {
      const dy = y - cy;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        const distSq = dx * dx + dy * dy;
        const falloff = Math.exp(-distSq / rSq);
        if (falloff < 0.01) continue;

        const i = this.idx(x, y);
        this.u[i] += vx * falloff;
        this.v[i] += vy * falloff;
        this.r[i] = Math.min(255, this.r[i] + color.r * falloff * intensity);
        this.g[i] = Math.min(255, this.g[i] + color.g * falloff * intensity);
        this.b[i] = Math.min(255, this.b[i] + color.b * falloff * intensity);
      }
    }
  }

  /**
   * Triggers a radial multi-filament vortex pulse at normalized coordinates.
   */
  triggerVortexBurst(nx = 0.5, ny = 0.5, arms = 6, force = 18): void {
    for (let k = 0; k < arms; k++) {
      const angle = (k / arms) * Math.PI * 2 + this.time * 0.7;
      const offsetX = Math.cos(angle) * 0.08;
      const offsetY = Math.sin(angle) * 0.08;
      // Tangential swirl + radial outward impulse
      const vx = (Math.cos(angle) * 0.65 - Math.sin(angle) * 0.75) * force;
      const vy = (Math.sin(angle) * 0.65 + Math.cos(angle) * 0.75) * force;
      this.addSplat(
        Math.max(0.08, Math.min(0.92, nx + offsetX)),
        Math.max(0.08, Math.min(0.92, ny + offsetY)),
        vx,
        vy,
        k % 3,
        4.6,
        1.15
      );
    }
  }

  /**
   * Adds subtle organic autonomous currents so the surface feels alive at rest.
   */
  injectAmbientFlow(dt: number): void {
    this.time += dt;
    const t = this.time;

    const x1 = 0.28 + Math.cos(t * 0.52) * 0.16;
    const y1 = 0.45 + Math.sin(t * 0.68) * 0.22;
    const vx1 = -Math.sin(t * 0.52) * 5.2;
    const vy1 = Math.cos(t * 0.68) * 5.2;
    this.addSplat(x1, y1, vx1, vy1, 0, 5.2, 0.22);

    const x2 = 0.72 + Math.sin(t * 0.44 + 1.4) * 0.17;
    const y2 = 0.55 + Math.cos(t * 0.58 + 0.9) * 0.2;
    const vx2 = Math.cos(t * 0.44 + 1.4) * 4.8;
    const vy2 = -Math.sin(t * 0.58 + 0.9) * 4.8;
    this.addSplat(x2, y2, vx2, vy2, 2, 4.8, 0.18);
  }

  /**
   * Advances velocity & dye fields by one timestep dt (clamped for stability).
   */
  step(rawDt: number): void {
    const dt = Math.max(0.001, Math.min(0.033, rawDt));

    this.applyVorticityConfinement(dt);
    this.project(this.u, this.v);

    // Swap velocity buffers and advect velocity
    this.uPrev.set(this.u);
    this.vPrev.set(this.v);
    this.advect(this.u, this.uPrev, this.uPrev, this.vPrev, dt, this.velocityDissipation);
    this.advect(this.v, this.vPrev, this.uPrev, this.vPrev, dt, this.velocityDissipation);
    this.setBoundary(1, this.u);
    this.setBoundary(2, this.v);

    this.project(this.u, this.v);

    // Swap dye buffers and advect RGB channels
    this.rPrev.set(this.r);
    this.gPrev.set(this.g);
    this.bPrev.set(this.b);
    this.advect(this.r, this.rPrev, this.u, this.v, dt, this.dyeDissipation);
    this.advect(this.g, this.gPrev, this.u, this.v, dt, this.dyeDissipation);
    this.advect(this.b, this.bPrev, this.u, this.v, dt, this.dyeDissipation);
    this.setBoundary(3, this.r);
    this.setBoundary(3, this.g);
    this.setBoundary(3, this.b);
  }

  private applyVorticityConfinement(dt: number): void {
    const cols = this.cols;
    const rows = this.rows;
    const u = this.u;
    const v = this.v;
    const curl = this.curl;

    curl.fill(0);
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x;
        const dvdx = (v[i + 1] - v[i - 1]) * 0.5;
        const dudy = (u[i + cols] - u[i - cols]) * 0.5;
        curl[i] = dvdx - dudy;
      }
    }

    const eps = 1e-5;
    const scale = this.vorticityStrength * dt;

    for (let y = 2; y < rows - 2; y++) {
      for (let x = 2; x < cols - 2; x++) {
        const i = y * cols + x;
        const dx = Math.abs(curl[i + 1]) - Math.abs(curl[i - 1]);
        const dy = Math.abs(curl[i + cols]) - Math.abs(curl[i - cols]);
        const len = Math.hypot(dx, dy) + eps;
        const nx = dx / len;
        const ny = dy / len;
        const c = curl[i];
        u[i] += ny * c * scale;
        v[i] -= nx * c * scale;
      }
    }
  }

  private project(u: Float32Array, v: Float32Array): void {
    const cols = this.cols;
    const rows = this.rows;
    const p = this.p;
    const div = this.div;

    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x;
        div[i] = -0.5 * (u[i + 1] - u[i - 1] + v[i + cols] - v[i - cols]);
        p[i] = 0;
      }
    }

    this.setBoundary(0, div);
    this.setBoundary(0, p);

    for (let iter = 0; iter < this.pressureIterations; iter++) {
      for (let y = 1; y < rows - 1; y++) {
        for (let x = 1; x < cols - 1; x++) {
          const i = y * cols + x;
          p[i] = (div[i] + p[i - 1] + p[i + 1] + p[i - cols] + p[i + cols]) * 0.25;
        }
      }
      this.setBoundary(0, p);
    }

    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x;
        u[i] -= 0.5 * (p[i + 1] - p[i - 1]);
        v[i] -= 0.5 * (p[i + cols] - p[i - cols]);
      }
    }

    this.setBoundary(1, u);
    this.setBoundary(2, v);
  }

  private advect(
    dst: Float32Array,
    src: Float32Array,
    u: Float32Array,
    v: Float32Array,
    dt: number,
    dissipation: number
  ): void {
    const cols = this.cols;
    const rows = this.rows;
    const maxX = cols - 1.5;
    const maxY = rows - 1.5;

    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x;
        let px = x - dt * u[i] * 14;
        let py = y - dt * v[i] * 14;

        if (px < 0.5) px = 0.5;
        if (px > maxX) px = maxX;
        if (py < 0.5) py = 0.5;
        if (py > maxY) py = maxY;

        const x0 = Math.floor(px);
        const y0 = Math.floor(py);
        const x1 = x0 + 1;
        const y1 = y0 + 1;
        const sx = px - x0;
        const sy = py - y0;

        const row0 = y0 * cols;
        const row1 = y1 * cols;
        const top = src[row0 + x0] * (1 - sx) + src[row0 + x1] * sx;
        const bot = src[row1 + x0] * (1 - sx) + src[row1 + x1] * sx;

        dst[i] = (top * (1 - sy) + bot * sy) * dissipation;
      }
    }
  }

  private setBoundary(axis: 0 | 1 | 2 | 3, field: Float32Array): void {
    const cols = this.cols;
    const rows = this.rows;

    for (let x = 1; x < cols - 1; x++) {
      field[x] =
        axis === 3 ? 0 : axis === 2 ? -field[cols + x] : field[cols + x];
      field[(rows - 1) * cols + x] =
        axis === 3
          ? 0
          : axis === 2
            ? -field[(rows - 2) * cols + x]
            : field[(rows - 2) * cols + x];
    }
    for (let y = 1; y < rows - 1; y++) {
      field[y * cols] =
        axis === 3 ? 0 : axis === 1 ? -field[y * cols + 1] : field[y * cols + 1];
      field[y * cols + (cols - 1)] =
        axis === 3
          ? 0
          : axis === 1
            ? -field[y * cols + (cols - 2)]
            : field[y * cols + (cols - 2)];
    }

    field[0] = 0.5 * (field[1] + field[cols]);
    field[cols - 1] = 0.5 * (field[cols - 2] + field[2 * cols - 1]);
    field[(rows - 1) * cols] = 0.5 * (field[(rows - 2) * cols] + field[(rows - 1) * cols + 1]);
    field[rows * cols - 1] =
      0.5 * (field[(rows - 1) * cols - 1] + field[rows * cols - 2]);
  }

  /**
   * Writes current dye buffer into an RGBA Uint8ClampedArray (length = cols * rows * 4)
   * with filmic tone-mapping for rich luminous fluid filaments on dark obsidian.
   */
  writeRgba(out: Uint8ClampedArray): void {
    const [bgR, bgG, bgB] = this.getPreset().background;
    const r = this.r;
    const g = this.g;
    const b = this.b;

    for (let i = 0; i < this.size; i++) {
      // Soft filmic shoulder curve to preserve crisp luminous highlights
      const rr = r[i];
      const gg = g[i];
      const bb = b[i];
      const lum = (rr + gg + bb) * 0.0018;
      const boost = 1 + Math.min(0.65, lum);

      const p = i * 4;
      out[p] = Math.min(255, Math.round(bgR + rr * boost));
      out[p + 1] = Math.min(255, Math.round(bgG + gg * boost));
      out[p + 2] = Math.min(255, Math.round(bgB + bb * boost));
      out[p + 3] = 255;
    }
  }

  /**
   * Computes total dye energy (useful for testing conservation/decay and animation presence).
   */
  getTotalDyeEnergy(): number {
    let total = 0;
    for (let i = 0; i < this.size; i++) {
      total += this.r[i] + this.g[i] + this.b[i];
    }
    return total;
  }

  /**
   * Computes peak kinetic speed magnitude in the field.
   */
  getMaxSpeed(): number {
    let maxSpeed = 0;
    for (let i = 0; i < this.size; i++) {
      const s = Math.hypot(this.u[i], this.v[i]);
      if (s > maxSpeed) maxSpeed = s;
    }
    return maxSpeed;
  }
}
