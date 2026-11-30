"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { walnutTexture } from "../woodTextures";

/**
 * Walnut lift-top coffee table. Measured by eye from the living-room photos.
 *
 * A plain walnut box, three boards high, open at the top for storage. Over it, a live-edge
 * walnut slab: straight along the back (sofa side), live along the front, narrowing toward
 * one end, with a small bite out of the other end. Black steel arms inside the box lift the
 * slab up and toward the sofa. The model lifts and lowers on its own so the mechanism shows.
 *
 * Units are metres; −z is the back (sofa side), +z the front; the floor is y = 0.
 */

const IN = 0.0254;

// top
const L = 1.17; // length
const Z_BACK = -0.23; // straight back edge
const Z_FRONT_LEFT = 0.22; // live edge at the wide end (−x)
const Z_FRONT_RIGHT = 0.065; // live edge at the narrow end (+x)
const T = 1.75 * IN; // slab thickness

// box
const BOX = { x: -0.04, z: -0.045, l: 0.62, d: 0.34, h: 0.4, wall: 0.75 * IN };
const BOARDS = 3; // horizontal boards up each face

// lift: how far the slab travels when raised
const LIFT = { up: 0.19, back: 0.09 };
const CYCLE = 10; // seconds for a full lower → raise → lower

function topShape() {
  // plan view in (x, z) with z drawn as shape-y
  const s = new THREE.Shape();
  const x0 = -L / 2;
  const x1 = L / 2;
  s.moveTo(x0, Z_BACK);
  s.lineTo(x1, Z_BACK);
  s.lineTo(x1, Z_FRONT_RIGHT);
  // the live edge: a slow taper with a little natural wander
  const n = 48;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const x = x1 - t * L;
    const base = Z_FRONT_RIGHT + (Z_FRONT_LEFT - Z_FRONT_RIGHT) * Math.pow(t, 0.85);
    const wander = Math.sin(t * 9.2) * 0.006 + Math.sin(t * 23 + 1) * 0.003 - Math.sin(t * Math.PI) * 0.012;
    s.lineTo(x, base + wander);
  }
  // the wide end, with a bite taken out of it near the front
  s.lineTo(x0, 0.19);
  s.quadraticCurveTo(x0 + 0.05, 0.16, x0 + 0.012, 0.115);
  s.lineTo(x0, 0.1);
  s.lineTo(x0, Z_BACK);
  return s;
}

const up = new THREE.Vector3(0, 1, 0);
const tmp = new THREE.Vector3();

/** stretch a unit box between two points */
function placeBar(mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) {
  tmp.subVectors(b, a);
  const len = tmp.length();
  mesh.position.addVectors(a, b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(up, tmp.normalize());
  mesh.scale.set(0.016, len, 0.006);
}

/** `lift` pins the slab (0 closed, 1 raised); leave it out to let it rise and fall on its own */
export default function WalnutLiftTopCoffeeTable({ lift }: { lift?: number }) {
  const parts = useMemo(() => {
    const topTex = walnutTexture({ seed: 11, sapwood: true }).clone();
    // extrude UVs are in metres; map the slab's footprint onto one texture, sapwood at the front
    topTex.repeat.set(1 / L, 1 / (Z_FRONT_LEFT - Z_BACK));
    topTex.offset.set(0.5, -Z_BACK / (Z_FRONT_LEFT - Z_BACK));
    topTex.needsUpdate = true;
    const faceMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.38, color: "#f2e2d4" });
    // the live edge and sawn ends: paler, rippled
    const edgeMat = new THREE.MeshStandardMaterial({
      map: walnutTexture({ seed: 4, sapwood: true }),
      roughness: 0.55,
      color: "#ffe0bf",
    });
    const boxMat = new THREE.MeshStandardMaterial({ map: walnutTexture({ seed: 19 }), roughness: 0.42, color: "#f4e4d6" });
    const innerMat = new THREE.MeshStandardMaterial({ map: walnutTexture({ seed: 27 }), roughness: 0.6, color: "#d8c4b4" });
    const seamMat = new THREE.MeshStandardMaterial({ color: "#1b0e07", roughness: 0.8 });
    const steelMat = new THREE.MeshStandardMaterial({ color: "#141414", roughness: 0.45, metalness: 0.6 });

    const topGeo = new THREE.ExtrudeGeometry(topShape(), {
      depth: T - 0.006,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
      curveSegments: 8,
    });
    topGeo.rotateX(Math.PI / 2); // shape-y → +z, thickness downward
    topGeo.translate(0, T - 0.003, 0); // underside at y = 0, top face at y = T
    return { faceMat, edgeMat, boxMat, innerMat, seamMat, steelMat, topGeo };
  }, []);

  const top = useRef<THREE.Group>(null);
  const arms = useRef<THREE.Group>(null);

  // arm anchors: inside each end wall of the box, and the matching points under the slab
  const armX = [BOX.x - BOX.l / 2 + BOX.wall + 0.012, BOX.x + BOX.l / 2 - BOX.wall - 0.012];
  const armZ = [BOX.z - 0.06, BOX.z + 0.06];
  const pivotY = BOX.h - 0.1;

  useFrame((state) => {
    // rest closed, rise, rest open, lower
    const p = (state.clock.elapsedTime % CYCLE) / CYCLE;
    const ramp = (a: number, b: number) => THREE.MathUtils.smoothstep(p, a, b);
    const t = lift ?? ramp(0.3, 0.45) - ramp(0.8, 0.95);
    const y = BOX.h + t * LIFT.up;
    const z = -t * LIFT.back;
    if (top.current) top.current.position.set(0, y, z);

    let i = 0;
    for (const x of armX) {
      for (const az of armZ) {
        const m = arms.current?.children[i++] as THREE.Mesh | undefined;
        if (!m) continue;
        // the arms lean as the slab travels back, like the real scissor lift
        placeBar(m, new THREE.Vector3(x, pivotY, az + 0.03), new THREE.Vector3(x, y - 0.004, az + z - 0.03));
      }
    }
  });

  const { x: bx, z: bz, l, d, h, wall } = BOX;
  const seamYs = Array.from({ length: BOARDS - 1 }, (_, i) => ((i + 1) * h) / BOARDS);

  return (
    <group>
      {/* the box: front and back run the full length, the ends sit between them */}
      {[bz + d / 2 - wall / 2, bz - d / 2 + wall / 2].map((z) => (
        <mesh key={`fb${z}`} position={[bx, h / 2, z]} material={parts.boxMat} castShadow receiveShadow>
          <boxGeometry args={[l, h, wall]} />
        </mesh>
      ))}
      {[bx - l / 2 + wall / 2, bx + l / 2 - wall / 2].map((x) => (
        <mesh key={`e${x}`} position={[x, h / 2, bz]} material={parts.boxMat} castShadow receiveShadow>
          <boxGeometry args={[wall, h, d - wall * 2]} />
        </mesh>
      ))}
      <mesh position={[bx, 0.04, bz]} material={parts.innerMat} receiveShadow>
        <boxGeometry args={[l - wall * 2, wall, d - wall * 2]} />
      </mesh>

      {/* the joints between the boards, front, back and ends */}
      {seamYs.map((y) => (
        <group key={y}>
          {[1, -1].map((s) => (
            <mesh key={s} position={[bx, y, bz + s * (d / 2 + 0.0005)]} material={parts.seamMat}>
              <boxGeometry args={[l - 0.004, 0.0025, 0.001]} />
            </mesh>
          ))}
          {[1, -1].map((s) => (
            <mesh key={`e${s}`} position={[bx + s * (l / 2 + 0.0005), y, bz]} material={parts.seamMat}>
              <boxGeometry args={[0.001, 0.0025, d - 0.004]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* steel mounting plates inside the end walls */}
      {armX.map((x) =>
        armZ.map((z) => (
          <mesh key={`${x}${z}`} position={[x, pivotY, z]} material={parts.steelMat}>
            <boxGeometry args={[0.006, 0.07, 0.09]} />
          </mesh>
        )),
      )}
      <group ref={arms}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} material={parts.steelMat} castShadow>
            <boxGeometry args={[1, 1, 1]} />
          </mesh>
        ))}
      </group>

      {/* the live-edge slab, which rides on the arms */}
      <group ref={top} position={[0, h, 0]}>
        <mesh geometry={parts.topGeo} material={[parts.faceMat, parts.edgeMat]} castShadow receiveShadow />
        {armX.map((x) => (
          <mesh key={x} position={[x, -0.003, BOX.z]} material={parts.steelMat}>
            <boxGeometry args={[0.03, 0.006, 0.2]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
