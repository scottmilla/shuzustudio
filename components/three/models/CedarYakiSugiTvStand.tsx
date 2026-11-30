"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { cedarTexture, paintCedar } from "../woodTextures";

/**
 * Cedar yaki sugi TV stand. Measured by eye from the room photos.
 *
 * One long cedar slab with live edges front and back, charred black. Along the edges, and in a
 * few broad patches, the char has burned through or worn away to golden, ropey cedar. It rests
 * on two black steel trapezoid frames, wider at the floor, on small felt levelers.
 *
 * Units are metres; +z is the front; the floor is y = 0.
 */

const IN = 0.0254;

const L = 1.95; // slab length
const T = 2.25 * IN; // slab thickness
const H = 0.47; // height to the top surface
const Z_MIN = -0.2; // bounds of the outline, for texture mapping
const Z_MAX = 0.23;

const LEGS_X = [-L / 2 + 0.42, L / 2 - 0.3];
const FRAME = { topHalf: 0.12, footHalf: 0.18, bar: 1.5 * IN, depth: 0.75 * IN };
const LEVELER = { r: 0.012, h: 0.012 };

const gauss = (x: number, mu: number, w: number) => Math.exp(-((x - mu) ** 2) / (2 * w * w));

/** the live edges, front and back, at fraction t along the length (0 = left end) */
function edges(t: number) {
  // wide, bulbous at the left end, slimming to the right, with the wander of a real log
  let front = 0.15 + 0.055 * (1 - t) + 0.014 * Math.sin(9 * t) + 0.007 * Math.sin(23 * t + 1);
  front -= 0.04 * gauss(t, 0.63, 0.018) + 0.025 * gauss(t, 0.11, 0.012); // checks and notches
  let back = -(0.135 + 0.03 * (1 - t) + 0.012 * Math.sin(7 * t + 2) + 0.006 * Math.sin(19 * t));
  // round off the ends
  const x = (t - 0.5) * L;
  const r = 0.09;
  const over = Math.abs(x) - (L / 2 - r);
  if (over > 0) {
    const k = Math.sqrt(Math.max(0, 1 - (over / r) ** 2));
    const mid = (front + back) / 2;
    front = mid + (front - mid) * k;
    back = mid + (back - mid) * k;
  }
  return { front, back };
}

function slabShape() {
  const s = new THREE.Shape();
  const n = 160;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const z = edges(t).front;
    if (i === 0) s.moveTo((t - 0.5) * L, z);
    else s.lineTo((t - 0.5) * L, z);
  }
  for (let i = n; i >= 0; i--) {
    const t = i / n;
    s.lineTo((t - 0.5) * L, edges(t).back);
  }
  s.closePath();
  return s;
}

/** the top face: black char, with raw cedar showing near the edges and in a few broad patches */
function paintTop() {
  const W = 2048;
  const Hc = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = Hc;
  const g = c.getContext("2d")!;

  // char
  g.fillStyle = "#0e0a08";
  g.fillRect(0, 0, W, Hc);
  for (let i = 0; i < 500; i++) {
    const y = Math.random() * Hc;
    const x = Math.random() * W;
    g.strokeStyle = `rgba(${Math.random() < 0.5 ? "60,40,28" : "0,0,0"},${0.2 + Math.random() * 0.3})`;
    g.lineWidth = 0.6 + Math.random() * 1.5;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 40 + Math.random() * 300, y + (Math.random() - 0.5) * 4);
    g.stroke();
  }

  // where the cedar shows through
  const mask = document.createElement("canvas");
  mask.width = W;
  mask.height = Hc;
  const m = mask.getContext("2d")!;
  const img = m.createImageData(W, Hc);
  for (let px = 0; px < W; px++) {
    const t = px / (W - 1);
    const { front, back } = edges(t);
    // how far in from the edge the char is gone: a thin rim everywhere, wide in places
    const bandF =
      0.004 + 0.09 * gauss(t, 0.36, 0.06) + 0.035 * gauss(t, 0.06, 0.025) + 0.04 * gauss(t, 0.88, 0.04) + 0.008 * Math.sin(t * 41) ** 4;
    const bandB = 0.003 + 0.045 * gauss(t, 0.96, 0.03) + 0.02 * gauss(t, 0.66, 0.02);
    for (let py = 0; py < Hc; py++) {
      const z = Z_MIN + (1 - py / (Hc - 1)) * (Z_MAX - Z_MIN); // canvas top is v = 1
      const wobble = 0.006 * Math.sin(px * 0.05 + py * 0.08);
      const a = Math.max(
        THREE.MathUtils.clamp((bandF + wobble - (front - z)) / 0.004, 0, 1),
        THREE.MathUtils.clamp((bandB + wobble - (z - back)) / 0.004, 0, 1),
      );
      const o = (py * W + px) * 4;
      img.data[o + 3] = a * 255;
    }
  }
  m.putImageData(img, 0, 0);
  m.globalCompositeOperation = "source-in";
  m.drawImage(paintCedar(91), 0, 0, W, Hc);
  g.drawImage(mask, 0, 0);
  return c;
}

/** a straight steel bar between two points */
function barProps(a: THREE.Vector3, b: THREE.Vector3) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  return {
    position: new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5),
    quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()),
    scale: new THREE.Vector3(FRAME.bar, len + FRAME.depth, FRAME.depth),
  };
}

function legBars(x: number) {
  const yTop = H - T - FRAME.depth / 2;
  const yFoot = LEVELER.h + FRAME.depth / 2;
  const p = (z: number, y: number) => new THREE.Vector3(x, y, z);
  const { topHalf: tt, footHalf: ff } = FRAME;
  return [
    barProps(p(-tt, yTop), p(tt, yTop)), // under the slab
    barProps(p(-ff, yFoot), p(ff, yFoot)), // on the floor
    barProps(p(-tt, yTop), p(-ff, yFoot)), // back post
    barProps(p(tt, yTop), p(ff, yFoot)), // front post
  ];
}

export default function CedarYakiSugiTvStand() {
  const parts = useMemo(() => {
    const topTex = new THREE.CanvasTexture(paintTop());
    topTex.colorSpace = THREE.SRGBColorSpace;
    topTex.anisotropy = 8;
    topTex.repeat.set(1 / L, 1 / (Z_MAX - Z_MIN)); // extrude UVs are in metres
    topTex.offset.set(0.5, -Z_MIN / (Z_MAX - Z_MIN));
    const topMat = new THREE.MeshStandardMaterial({ map: topTex, bumpMap: topTex, bumpScale: 2, roughness: 0.7 });
    const edgeMat = new THREE.MeshStandardMaterial({ map: cedarTexture(17), bumpMap: cedarTexture(17), bumpScale: 3, roughness: 0.75 });
    const steelMat = new THREE.MeshStandardMaterial({ color: "#121212", roughness: 0.5, metalness: 0.55 });
    const feltMat = new THREE.MeshStandardMaterial({ color: "#4a6f86", roughness: 0.9 });

    const slabGeo = new THREE.ExtrudeGeometry(slabShape(), {
      depth: T - 0.008,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
      curveSegments: 4,
    });
    slabGeo.rotateX(Math.PI / 2); // shape-y → +z, thickness downward
    slabGeo.translate(0, H - 0.004, 0);
    return { topMat, edgeMat, steelMat, feltMat, slabGeo, bars: LEGS_X.flatMap(legBars) };
  }, []);

  return (
    <group>
      <mesh geometry={parts.slabGeo} material={[parts.topMat, parts.edgeMat]} castShadow receiveShadow />

      {parts.bars.map((b, i) => (
        <mesh key={i} {...b} material={parts.steelMat} castShadow receiveShadow>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}

      {LEGS_X.flatMap((x) =>
        [-1, 1].map((s) => (
          <mesh key={`${x}${s}`} position={[x, LEVELER.h / 2, s * (FRAME.footHalf - 0.01)]} material={parts.feltMat}>
            <cylinderGeometry args={[LEVELER.r, LEVELER.r, LEVELER.h, 16]} />
          </mesh>
        )),
      )}
    </group>
  );
}
