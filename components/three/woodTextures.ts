import * as THREE from "three";

/**
 * Procedural wood textures, painted once on a canvas and shared. Grain runs along U.
 *
 * Yaki sugi (shou sugi ban) wood: charred black, brushed back so the
 * grain lifts in warm brown, then oiled.
 */

type Opts = {
  /** 0 = barely brushed (deep black), 1 = heavily brushed (more brown showing) */
  brushed: number;
  seed: number;
  /** a few fine checks in the char, like the top surface */
  checks?: boolean;
};

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function paint({ brushed, seed, checks }: Opts) {
  const W = 1024;
  const H = 256;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const r = rng(seed);

  // char base
  g.fillStyle = "#120e0b";
  g.fillRect(0, 0, W, H);

  // growth rings seen as long wavy lines; the soft earlywood brushes away, leaving brown
  const lines = 46;
  for (let i = 0; i < lines; i++) {
    const y0 = (i / lines) * H + r() * 6;
    const amp = 2 + r() * 7;
    const freq = 0.002 + r() * 0.004;
    const phase = r() * Math.PI * 2;
    const warm = r() < 0.5 ? "92,56,34" : "120,74,44";
    const alpha = (0.08 + r() * 0.22) * (0.4 + brushed);
    g.strokeStyle = `rgba(${warm},${alpha})`;
    g.lineWidth = 1 + r() * 3.5 * brushed;
    g.beginPath();
    for (let x = 0; x <= W; x += 8) {
      const y = y0 + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 3.1 + phase) * amp * 0.25;
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }

  // brush streaks along the grain
  for (let i = 0; i < 900 * brushed; i++) {
    const x = r() * W;
    const y = r() * H;
    const len = 20 + r() * 160;
    g.strokeStyle = `rgba(150,96,58,${0.03 + r() * 0.06})`;
    g.lineWidth = 0.6 + r();
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + len, y + (r() - 0.5) * 2);
    g.stroke();
  }

  // fine checks in the char
  if (checks) {
    for (let i = 0; i < 160; i++) {
      const x = r() * W;
      const y = r() * H;
      g.strokeStyle = `rgba(0,0,0,${0.35 + r() * 0.4})`;
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 10, y + 4 + r() * 10);
      g.stroke();
    }
  }

  // speckle of ash and sheen
  const img = g.getImageData(0, 0, W, H);
  for (let p = 0; p < img.data.length; p += 4) {
    const n = (r() - 0.5) * 14;
    img.data[p] = Math.max(0, img.data[p] + n);
    img.data[p + 1] = Math.max(0, img.data[p + 1] + n);
    img.data[p + 2] = Math.max(0, img.data[p + 2] + n);
  }
  g.putImageData(img, 0, 0);
  return c;
}

/**
 * Black walnut: chocolate brown with darker streaks and the long cathedral arcs of a
 * flat-sawn board, warmer and paler near the sapwood.
 */
type WalnutOpts = { seed: number; /** paint a golden sapwood band along one edge (v = 1) */ sapwood?: boolean };

function paintWalnut({ seed, sapwood }: WalnutOpts) {
  const W = 1024;
  const H = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const r = rng(seed);

  const base = g.createLinearGradient(0, 0, 0, H);
  // canvas top is v = 1 once uploaded, so the sapwood side is painted at y = 0
  base.addColorStop(0, sapwood ? "#7a4a2a" : "#523020");
  base.addColorStop(0.5, "#4a2b1b");
  base.addColorStop(1, "#5a3622");
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);

  // broad tonal streaks along the length
  for (let i = 0; i < 26; i++) {
    const y = r() * H;
    const h = 8 + r() * 50;
    const dark = r() < 0.55;
    g.fillStyle = dark ? `rgba(30,16,8,${0.12 + r() * 0.2})` : `rgba(140,90,55,${0.08 + r() * 0.14})`;
    g.beginPath();
    g.ellipse(r() * W, y, 200 + r() * 500, h, (r() - 0.5) * 0.03, 0, Math.PI * 2);
    g.fill();
  }

  // cathedral arcs: nested, stretched loops
  const cx = W * (0.35 + r() * 0.3);
  const cy = H * (0.4 + r() * 0.2);
  for (let k = 1; k < 30; k++) {
    const rx = k * (16 + r() * 4);
    const ry = k * (6 + r() * 2.5);
    g.strokeStyle = `rgba(${r() < 0.5 ? "28,14,6" : "120,76,44"},${0.18 + r() * 0.25})`;
    g.lineWidth = 1 + r() * 2.5;
    g.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.04) {
      const wob = 1 + Math.sin(a * 3 + k) * 0.04;
      const x = cx + Math.cos(a) * rx * 2.6 * wob;
      const y = cy + Math.sin(a) * ry * wob;
      if (a === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }

  // fine straight grain
  for (let i = 0; i < 260; i++) {
    const y = r() * H;
    g.strokeStyle = `rgba(${r() < 0.6 ? "25,12,5" : "150,100,60"},${0.05 + r() * 0.1})`;
    g.lineWidth = 0.6 + r() * 1.2;
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= W; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 2);
    g.stroke();
  }

  if (sapwood) {
    const sap = g.createLinearGradient(0, H * 0.18, 0, 0);
    sap.addColorStop(0, "rgba(200,146,90,0)");
    sap.addColorStop(0.5, "rgba(200,146,90,0.5)");
    sap.addColorStop(1, "rgba(222,176,118,0.8)");
    g.fillStyle = sap;
    g.fillRect(0, 0, W, H * 0.18);
  }
  return c;
}

/**
 * Raw cedar where the char has burned through or worn off: golden, ropey and fibrous,
 * with red-brown streaks and a few black flecks of char left behind.
 */
function paintCedar(seed: number) {
  const W = 1024;
  const H = 256;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const r = rng(seed);
  g.fillStyle = "#a96a3c";
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 700; i++) {
    const y = r() * H;
    const x = r() * W;
    const len = 40 + r() * 300;
    const tone = r();
    g.strokeStyle =
      tone < 0.4 ? `rgba(110,46,22,${0.2 + r() * 0.3})` : tone < 0.8 ? `rgba(222,160,96,${0.12 + r() * 0.28})` : `rgba(20,12,8,${0.2 + r() * 0.4})`;
    g.lineWidth = 0.8 + r() * 2.2;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 1; k <= 6; k++) g.lineTo(x + (len * k) / 6, y + (r() - 0.5) * 6);
    g.stroke();
  }
  return c;
}

export { paintCedar };

/**
 * Cherry: warm salmon-to-red-brown, with bold flowing grain. Flat-sawn cathedral arches
 * stacked along the board, long wavy growth lines, chatoyant light ribbons that shimmer,
 * and the small dark gum flecks cherry is known for.
 */
function paintCherry(seed: number) {
  const W = 1024;
  const H = 256;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const r = rng(seed);

  const base = g.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, "#9a4626");
  base.addColorStop(0.45, "#ad5630");
  base.addColorStop(1, "#943f22");
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);

  // broad tone changes along the board
  for (let i = 0; i < 14; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(120,50,24,${0.08 + r() * 0.12})` : `rgba(230,150,95,${0.08 + r() * 0.12})`;
    g.beginPath();
    g.ellipse(r() * W, r() * H, 120 + r() * 300, 14 + r() * 40, 0, 0, Math.PI * 2);
    g.fill();
  }

  // long growth lines that wander along the length
  for (let i = 0; i < 70; i++) {
    const y0 = r() * H;
    const amp = 2 + r() * 10;
    const f = 0.004 + r() * 0.008;
    const ph = r() * 6.28;
    g.strokeStyle = `rgba(${r() < 0.75 ? "100,36,16" : "62,22,8"},${0.12 + r() * 0.28})`;
    g.lineWidth = 1.2 + r() * 3.5;
    g.beginPath();
    for (let x = 0; x <= W; x += 6) {
      const y = y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.7 + ph) * amp * 0.3;
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }

  // cathedral arches, one or two per board
  const arches = 1 + Math.floor(r() * 2);
  for (let a = 0; a < arches; a++) {
    const tipX = W * (0.25 + r() * 0.6);
    const cy = H * (0.35 + r() * 0.3);
    for (let k = 1; k < 16; k++) {
      const reach = k * (26 + r() * 6); // how far back the arch's legs run
      const spread = k * (7 + r() * 2);
      g.strokeStyle = `rgba(${r() < 0.7 ? "92,30,12" : "56,18,6"},${0.3 + r() * 0.35})`;
      g.lineWidth = 2 + r() * 3.5;
      g.beginPath();
      for (let s = -1; s <= 1; s += 0.02) {
        // a parabola opening toward −x: its tip points along the grain
        const y = cy + s * spread + Math.sin(s * 5 + k) * 1.5;
        const x = tipX - reach * 0.12 - reach * s * s;
        if (s === -1) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
  }

  // chatoyance: soft light ribbons across the grain
  for (let i = 0; i < 9; i++) {
    const x = r() * W;
    const grad = g.createLinearGradient(x - 30, 0, x + 30, 0);
    grad.addColorStop(0, "rgba(255,200,150,0)");
    grad.addColorStop(0.5, `rgba(255,190,140,${0.06 + r() * 0.08})`);
    grad.addColorStop(1, "rgba(255,200,150,0)");
    g.fillStyle = grad;
    g.fillRect(x - 30, 0, 60, H);
  }

  // gum flecks
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(40,14,6,${0.4 + r() * 0.4})`;
    g.beginPath();
    g.ellipse(r() * W, r() * H, 2 + r() * 6, 0.6 + r() * 1.2, 0, 0, Math.PI * 2);
    g.fill();
  }
  return c;
}

const cache = new Map<string, THREE.CanvasTexture>();

function toTexture(key: string, paintFn: () => HTMLCanvasElement, vertical: boolean) {
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = new THREE.CanvasTexture(paintFn());
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  if (vertical) {
    tex.center.set(0.5, 0.5);
    tex.rotation = Math.PI / 2;
  }
  cache.set(key, tex);
  return tex;
}

export function charredTexture(opts: Opts, vertical = false) {
  return toTexture(`char-${opts.brushed}-${opts.seed}-${opts.checks}-${vertical}`, () => paint(opts), vertical);
}

export function walnutTexture(opts: WalnutOpts, vertical = false) {
  return toTexture(`walnut-${opts.seed}-${opts.sapwood}-${vertical}`, () => paintWalnut(opts), vertical);
}

export function cedarTexture(seed: number, vertical = false) {
  return toTexture(`cedar-${seed}-${vertical}`, () => paintCedar(seed), vertical);
}

export function cherryTexture(seed: number, vertical = false) {
  return toTexture(`cherry-${seed}-${vertical}`, () => paintCherry(seed), vertical);
}

/**
 * A flat-sawn, open-grained board like oak. The rings are cut from a real shape: distance from the
 * tree's heart plus some long, lazy noise. Where the surface runs flat to the rings (the middle) they
 * open into broad dark islands; toward the sides they close up into straight lines.
 * `heart` is where that middle falls across the board, 0 to 1. Grain runs along U.
 */
function paintFlatSawn(seed: number, heart: number) {
  const W = 768;
  const H = 640;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const r = rng(seed);
  const N = 64;
  const grid = Array.from({ length: N * N }, () => r());
  const noise = (x: number, y: number) => {
    const [i, j] = [Math.floor(x), Math.floor(y)];
    const s = (t: number) => t * t * (3 - 2 * t);
    const [u, v] = [s(x - i), s(y - j)];
    const at = (a: number, b: number) => grid[(b % N) * N + (a % N)];
    const top = at(i, j) * (1 - u) + at(i + 1, j) * u;
    const low = at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u;
    return top * (1 - v) + low * v;
  };

  const img = g.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    const v = y / H;
    // neighbouring fibres are cut at slightly different places, which frays the ends of each figure
    const fray = (noise(5, v * 150) - 0.5) * 0.09 + (r() - 0.5) * 0.02;
    const d = v - heart;
    const calm = Math.min(1, Math.abs(d) * 3.2); // the sides run straighter than the middle
    for (let x = 0; x < W; x++) {
      const u = x / W + fray;
      const depth = d * d * 24 + noise(u * 4.4 + 3, v * 7 + 2) * (1.5 - calm) + noise(u * 9 + 20, v * 26 + 7) * 0.2;
      const ring = depth - Math.floor(depth);
      // each year starts abruptly with dark, porous wood and fades into pale, dense wood
      const dark = Math.min(1, ring / 0.06) * Math.min(1, Math.max(0, (0.46 - ring) / 0.14));
      const fibre = noise(u * 14, v * 300 + 11) - 0.5;
      const k = Math.min(1, dark * (0.62 + fibre * 0.5) + Math.max(0, fibre) * 0.3);
      const p = (y * W + x) * 4;
      img.data[p] = 190 - 76 * k + fibre * 16;
      img.data[p + 1] = 124 - 62 * k + fibre * 15;
      img.data[p + 2] = 78 - 42 * k + fibre * 12;
      img.data[p + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);

  // open pores: short dark dashes along the grain
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(70,38,20,${0.1 + r() * 0.22})`;
    g.fillRect(r() * W, r() * H, 5 + r() * 18, 1);
  }
  return c;
}

export function flatSawnTexture(seed: number, heart = 0.5) {
  return toTexture(`flatsawn-${seed}-${heart}`, () => paintFlatSawn(seed, heart), false);
}
