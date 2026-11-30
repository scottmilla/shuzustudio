"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import { charredTexture } from "../woodTextures";

/**
 * Yaki sugi side table, poplar. Measured by eye from the turnaround videos and room photos.
 *
 * It is deliberately asymmetric:
 *  - end A (−x): one wide slab leg, centred across the depth, leaning outward along the length
 *  - end B (+x): two slim legs at the corners, splayed outward front-to-back like an A
 * Every leg tapers toward the foot and comes up through the top as a wedged through-tenon
 * (one at end A, two at end B). The top is a long octagon, all four
 * corners clipped. All three legs are the same 3″ × ¾″ board, turned differently: the slab
 * shows its 3″ face from the end, the two slim legs show theirs from the side. A cross rail joins
 * the two slim legs, and a stretcher runs from the slab leg and half-laps over that rail. Rail and
 * stretcher are the same 3″ board laid flat.
 *
 * Units are metres; +z is the front; the floor is y = 0.
 */

const L = 0.68; // top length
const D = 0.31; // top depth
const H = 0.64; // height to the top surface
const T = 0.026; // top thickness
const CHAMFER = { x: 0.035, z: 0.045 };

const IN = 0.0254;
const FACE = 3 * IN; // every leg's wide face
const EDGE = 0.75 * IN; // every leg's thickness
const TAPER = 0.8; // the wide face narrows toward the foot

// sections are (x, z): the slab turns its wide face to the end, the slim legs to the side
const SLAB_TOP: [number, number] = [EDGE, FACE];
const SLAB_FOOT: [number, number] = [EDGE, FACE * TAPER];
const SLAB_INSET = 0.075; // slab centre in from end A
const SLAB_LEAN = 0.07; // how far its foot moves outward

const SLIM_TOP: [number, number] = [FACE, EDGE];
const SLIM_FOOT: [number, number] = [FACE * TAPER, EDGE];
const SLIM_INSET = { x: 0.08, z: 0.05 };
const SLIM_SPLAY = 0.045; // how far each foot moves outward front/back

const RAIL_Y = 0.2; // top of the cross rail
// both lie flat, 3″ wide and ¾″ thick, half-lapped where they cross
const RAIL = { x: FACE, y: EDGE };
const STRETCHER = { y: EDGE, z: FACE };

type V2 = [number, number];
type LegSpec = { top: V2; foot: V2; topSize: V2; footSize: V2 };

const xA = -L / 2 + SLAB_INSET;
const xB = L / 2 - SLIM_INSET.x;
const zB = D / 2 - SLIM_INSET.z;

const slab: LegSpec = { top: [xA, 0], foot: [xA - SLAB_LEAN, 0], topSize: SLAB_TOP, footSize: SLAB_FOOT };
const slimFront: LegSpec = { top: [xB, zB], foot: [xB, zB + SLIM_SPLAY], topSize: SLIM_TOP, footSize: SLIM_FOOT };
const slimBack: LegSpec = { top: [xB, -zB], foot: [xB, -zB - SLIM_SPLAY], topSize: SLIM_TOP, footSize: SLIM_FOOT };
const legs = [slab, slimFront, slimBack];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** a leg's centre and section at height y */
const at = (leg: LegSpec, y: number) => {
  const t = y / H;
  return {
    x: lerp(leg.foot[0], leg.top[0], t),
    z: lerp(leg.foot[1], leg.top[1], t),
    w: lerp(leg.footSize[0], leg.topSize[0], t),
    d: lerp(leg.footSize[1], leg.topSize[1], t),
  };
};

/** a tapered leg from the floor up to the top surface (the through-tenon ends flush) */
function legGeometry(leg: LegSpec) {
  const g = new THREE.BoxGeometry(1, 1, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = (p.getY(i) + 0.5) * (H - 0.0015);
    const s = at(leg, y);
    p.setXYZ(i, s.x + p.getX(i) * s.w, y, s.z + p.getZ(i) * s.d);
  }
  g.computeVertexNormals();
  return g;
}

function topShape() {
  // plan view in (x, z): a long octagon, long edges faintly bowed
  const s = new THREE.Shape();
  const [x0, x1, z0, z1] = [-L / 2, L / 2, -D / 2, D / 2];
  const { x: cx, z: cz } = CHAMFER;
  const bow = 0.005;
  s.moveTo(x0 + cx, z0);
  s.quadraticCurveTo(0, z0 - bow, x1 - cx, z0);
  s.lineTo(x1, z0 + cz);
  s.lineTo(x1, z1 - cz);
  s.lineTo(x1 - cx, z1);
  s.quadraticCurveTo(0, z1 + bow, x0 + cx, z1);
  s.lineTo(x0, z1 - cz);
  s.lineTo(x0, z0 + cz);
  s.lineTo(x0 + cx, z0);
  return s;
}

export default function YakiSugiSideTable() {
  const parts = useMemo(() => {
    const topTex = charredTexture({ brushed: 0.35, seed: 7, checks: true });
    const topMap = topTex.clone();
    topMap.repeat.set(1 / L, 1 / D); // extrude UVs are in metres
    topMap.needsUpdate = true;
    const legTex = charredTexture({ brushed: 0.8, seed: 21 }, true);
    const railTex = charredTexture({ brushed: 1, seed: 33 });

    const topMat = new THREE.MeshStandardMaterial({
      map: topMap,
      bumpMap: topMap,
      bumpScale: 1.5,
      roughness: 0.6,
      color: "#b0a294",
      envMapIntensity: 0.45,
    });
    const legMat = new THREE.MeshStandardMaterial({ map: legTex, bumpMap: legTex, roughness: 0.5, color: "#f0dcc8" });
    // the rail was brushed hardest and reads a little lighter
    const railMat = new THREE.MeshStandardMaterial({ bumpMap: railTex, roughness: 0.7, color: "#3e342e" });
    // tenon end grain and wedges read darker than the brushed top
    const tenonMat = new THREE.MeshStandardMaterial({ color: "#070605", roughness: 0.85 });

    const topGeo = new THREE.ExtrudeGeometry(topShape(), {
      depth: T - 0.006,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 3,
      curveSegments: 16,
    });
    // extrude builds in XY going +Z; rotating about X lays shape-y onto +z and the thickness downward
    topGeo.rotateX(Math.PI / 2);
    topGeo.translate(0, H - 0.003, 0);

    return { topMat, legMat, railMat, tenonMat, topGeo, legGeos: legs.map(legGeometry) };
  }, []);

  const railMid = RAIL_Y - RAIL.y / 2;
  const f = at(slimFront, railMid);
  const b = at(slimBack, railMid);
  const railX = xB; // mortised into the middle of the slim legs' wide faces
  const stretcherY = RAIL_Y; // half-lapped: half its thickness stands above the rail
  const stretcherX0 = at(slab, stretcherY).x; // tenoned into the middle of the slab leg
  const stretcherX1 = railX + RAIL.x / 2; // ends flush with the far side of the rail

  return (
    <group>
      <mesh geometry={parts.topGeo} material={parts.topMat} castShadow receiveShadow />

      {parts.legGeos.map((g, i) => (
        <mesh key={i} geometry={g} material={parts.legMat} castShadow receiveShadow />
      ))}

      {/* through-tenons showing on the top: one long one over the slab, two small at the slim end */}
      <mesh position={[xA, H + 0.0006, 0]} material={parts.tenonMat}>
        <boxGeometry args={[EDGE * 0.8, 0.0012, FACE * 0.6]} />
      </mesh>
      {[zB, -zB].map((z) => (
        <mesh key={z} position={[xB, H + 0.0006, z]} material={parts.tenonMat}>
          <boxGeometry args={[FACE * 0.6, 0.0012, EDGE * 0.8]} />
        </mesh>
      ))}

      <RoundedBox
        args={[RAIL.x, RAIL.y, f.z - b.z]}
        radius={0.003}
        position={[railX, railMid, (f.z + b.z) / 2]}
        material={parts.railMat}
        castShadow
        receiveShadow
      />

      {/* the stretcher, laid flat, from the slab leg over the rail */}
      <RoundedBox
        args={[stretcherX1 - stretcherX0, STRETCHER.y, STRETCHER.z]}
        radius={0.004}
        position={[(stretcherX0 + stretcherX1) / 2, stretcherY, 0]}
        material={parts.legMat}
        castShadow
        receiveShadow
      />
    </group>
  );
}
