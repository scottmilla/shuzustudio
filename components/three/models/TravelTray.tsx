"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { flatSawnTexture, walnutTexture } from "../woodTextures";

/**
 * Travel tray. Proportions recovered from one frame of the video by undoing its perspective;
 * the overall size is a guess, since nothing in shot gives the scale.
 *
 * A flat-sawn red oak board with its four corners clipped, the grain running front to back. A thin poplar
 * strip is pinned along each long edge with two dowels, to stop things sliding off. Each end has a
 * rough-hewn walnut handle, its outer corners cut away, pinned through the middle with a dowel.
 * The left handle stands a little proud of the board; the right one sits level with it.
 *
 * Units are metres; +z is the front; the table is y = 0.
 */

const L = 0.4; // board length, handle to handle
const D = 0.335; // board depth
const T = 0.023; // board thickness
const CLIP = { x: 0.045, z: 0.03 };

const STRIP = { width: 0.027, height: 0.007 };
const DOWEL_R = 0.0072;

const HANDLE = { length: 0.232, out: 0.042, cut: 0.034 };

type P = [number, number];

/** extrude a plan drawn in (x, z), standing it on height y */
function slab(plan: P[], y: number, height: number, bevel: number) {
  const s = new THREE.Shape();
  plan.forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z)));
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: height - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
  });
  g.rotateX(Math.PI / 2); // shape-y → +z, thickness downward
  g.translate(0, y + height - bevel, 0);
  return g;
}

const board: P[] = [
  [-L / 2 + CLIP.x, -D / 2],
  [L / 2 - CLIP.x, -D / 2],
  [L / 2, -D / 2 + CLIP.z],
  [L / 2, D / 2 - CLIP.z],
  [L / 2 - CLIP.x, D / 2],
  [-L / 2 + CLIP.x, D / 2],
  [-L / 2, D / 2 - CLIP.z],
  [-L / 2, -D / 2 + CLIP.z],
];

// the strips' ends are cut on a slant, longer on the inner side
const zIn = D / 2 - STRIP.width;
const strips: P[][] = [
  [[-0.152, D / 2], [0.146, D / 2], [0.156, zIn + 0.008], [0.152, zIn], [-0.16, zIn]],
  [[-0.142, -D / 2], [0.154, -D / 2], [0.166, -zIn], [-0.152, -zIn]],
];

const dowels: P[] = [
  [-0.137, D / 2 - STRIP.width / 2],
  [0.124, D / 2 - STRIP.width / 2],
  [-0.13, -D / 2 + STRIP.width / 2],
  [0.138, -D / 2 + STRIP.width / 2],
];

/** a handle in plan, working outward from the end of the board; hewn, so nothing is quite even */
function handlePlan(side: 1 | -1): P[] {
  const h = HANDLE.length / 2;
  const x = (out: number) => side * (L / 2 + out);
  return [
    [x(0), -h],
    [x(HANDLE.out * 0.8), -h + HANDLE.cut * 0.75],
    [x(HANDLE.out), -h + HANDLE.cut * 1.25],
    [x(HANDLE.out * 1.03), 0.012],
    [x(HANDLE.out * 0.95), h - HANDLE.cut],
    [x(0), h],
  ];
}

const handles = [
  { side: -1, y: 0.004, height: 0.028 },
  { side: 1, y: 0, height: 0.0235 },
] as const;

export default function TravelTray() {
  const parts = useMemo(() => {
    // the grain runs along z: turn the texture a quarter and fit it to the board once
    const grain = flatSawnTexture(12, 0.52).clone();
    grain.rotation = Math.PI / 2;
    grain.repeat.set(1 / D, 1 / L);
    grain.offset.set(0.5, 0.5);
    grain.needsUpdate = true;

    const rough = walnutTexture({ seed: 63 }, true).clone();
    rough.repeat.set(3, 3);
    rough.needsUpdate = true;

    return {
      boardMat: new THREE.MeshStandardMaterial({ map: grain, bumpMap: grain, bumpScale: 0.4, roughness: 0.6 }),
      endMat: new THREE.MeshStandardMaterial({ color: "#8a5a3a", roughness: 0.8 }),
      stripMat: new THREE.MeshStandardMaterial({ color: "#dcb878", roughness: 0.55 }),
      dowelMat: new THREE.MeshStandardMaterial({ color: "#8d5f3e", roughness: 0.75 }),
      handleMat: new THREE.MeshStandardMaterial({ map: rough, bumpMap: rough, bumpScale: 2.5, roughness: 0.75, color: "#b59c8c" }),
      board: slab(board, 0, T, 0.0012),
      strips: strips.map((s) => slab(s, T, STRIP.height, 0.0008)),
      handles: handles.map((h) => slab(handlePlan(h.side), h.y, h.height, 0.0025)),
    };
  }, []);

  return (
    <group>
      <mesh geometry={parts.board} material={[parts.boardMat, parts.endMat]} castShadow receiveShadow />
      {parts.strips.map((g, i) => (
        <mesh key={i} geometry={g} material={parts.stripMat} castShadow receiveShadow />
      ))}
      {dowels.map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, T + STRIP.height, z]} material={parts.dowelMat} receiveShadow>
          <cylinderGeometry args={[DOWEL_R, DOWEL_R, 0.0012, 24]} />
        </mesh>
      ))}
      {parts.handles.map((g, i) => (
        <mesh key={i} geometry={g} material={parts.handleMat} castShadow receiveShadow />
      ))}
      {/* the dowel through each handle stands out a touch from its outer face */}
      {handles.map(({ side, y, height }) => (
        <mesh
          key={side}
          position={[side * (L / 2 + HANDLE.out + 0.001), y + height / 2, 0.004]}
          rotation={[0, 0, Math.PI / 2]}
          material={parts.dowelMat}
          castShadow
        >
          <cylinderGeometry args={[0.006, 0.006, 0.01, 20]} />
        </mesh>
      ))}
    </group>
  );
}
