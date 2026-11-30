"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { walnutTexture } from "../woodTextures";

/**
 * A pair of couch side tables: walnut tops on yaki sugi pine. Measured by eye from the video.
 *
 * Each table is a walnut top with clipped corners resting on two thick pine slabs, one at each
 * end. The slabs are cut as tall, uneven hexagons (corners knocked off at the top and, more
 * steeply, at the bottom), like split stone, and turn their broad faces to the ends.
 * The two tables stand side by side, the second turned half round.
 *
 * Units are metres; the floor is y = 0.
 */

const IN = 0.0254;

const L = 0.56; // top length, between the slabs
const D = 0.45; // top depth
const H = 0.62; // height to the top surface
const T = 1 * IN; // walnut top thickness
const CLIP = 0.05; // the top's clipped corners

const SLAB_T = 1.75 * IN; // slab thickness
const SLAB_INSET = 0.07; // slab centre in from each end of the top
const SLAB_H = H - T;

/** the slab's outline in (u across the depth, v up): a tall hexagon, faceted on both sides */
const SLAB_OUTLINE: [number, number][] = [
  [-0.12, SLAB_H],
  [0.12, SLAB_H],
  [0.15, SLAB_H - 0.13],
  [0.15, 0.2],
  [0.07, 0],
  [-0.07, 0],
  [-0.15, 0.2],
  [-0.15, SLAB_H - 0.13],
];

const GAP = 0.3; // between the two tables

function topShape() {
  const s = new THREE.Shape();
  const [x0, x1, z0, z1] = [-L / 2, L / 2, -D / 2, D / 2];
  s.moveTo(x0 + CLIP, z0);
  s.lineTo(x1 - CLIP, z0);
  s.lineTo(x1, z0 + CLIP);
  s.lineTo(x1, z1 - CLIP);
  s.lineTo(x1 - CLIP, z1);
  s.lineTo(x0 + CLIP, z1);
  s.lineTo(x0, z1 - CLIP);
  s.lineTo(x0, z0 + CLIP);
  s.lineTo(x0 + CLIP, z0);
  return s;
}

function slabShape() {
  const s = new THREE.Shape();
  SLAB_OUTLINE.forEach(([u, v], i) => (i ? s.lineTo(u, v) : s.moveTo(u, v)));
  s.closePath();
  return s;
}

function Table({ parts }: { parts: ReturnType<typeof useParts> }) {
  return (
    <group>
      <mesh geometry={parts.topGeo} material={[parts.topMat, parts.topEdgeMat]} castShadow receiveShadow />
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          geometry={parts.slabGeo}
          material={parts.slabMat}
          position={[side * (L / 2 - SLAB_INSET), 0, 0]}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}

function useParts() {
  return useMemo(() => {
    const topTex = walnutTexture({ seed: 41 }).clone();
    topTex.repeat.set(1 / L, 1 / D); // extrude UVs are in metres
    topTex.offset.set(0.5, 0.5);
    topTex.needsUpdate = true;
    const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.4, color: "#ffeee0" });
    const topEdgeMat = new THREE.MeshStandardMaterial({ map: walnutTexture({ seed: 42 }), roughness: 0.5, color: "#e8d2c0" });

    // pine charred and brushed hard, then oiled: deep brown with the grain showing, running up the slab
    const slabTex = walnutTexture({ seed: 57 }).clone();
    slabTex.center.set(0.5, 0.5);
    slabTex.rotation = Math.PI / 2;
    slabTex.repeat.set(1 / SLAB_H, 1 / 0.3);
    slabTex.needsUpdate = true;
    const slabMat = new THREE.MeshStandardMaterial({ map: slabTex, bumpMap: slabTex, roughness: 0.55, color: "#8a6c5e" });

    const topGeo = new THREE.ExtrudeGeometry(topShape(), {
      depth: T - 0.004,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 2,
    });
    topGeo.rotateX(Math.PI / 2); // shape-y → +z, thickness downward
    topGeo.translate(0, H - 0.002, 0);

    // the slab is drawn in (u, v) = (z, y) and extruded along x
    const slabGeo = new THREE.ExtrudeGeometry(slabShape(), {
      depth: SLAB_T - 0.006,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
    });
    slabGeo.translate(0, 0, -(SLAB_T - 0.006) / 2);
    slabGeo.rotateY(Math.PI / 2); // shape-x → −z, extrusion → +x
    return { topMat, topEdgeMat, slabMat, topGeo, slabGeo };
  }, []);
}

export default function WalnutYakiSugiCouchSideTables() {
  const parts = useParts();
  const offset = (L + GAP) / 2;
  return (
    <group>
      <group position={[-offset, 0, 0]}>
        <Table parts={parts} />
      </group>
      <group position={[offset, 0, 0]} rotation={[0, Math.PI, 0]}>
        <Table parts={parts} />
      </group>
    </group>
  );
}
