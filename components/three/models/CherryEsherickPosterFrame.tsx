"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { cherryTexture } from "../woodTextures";

/**
 * Cherry frame for a poster of Wharton Esherick's spiral staircase, made from scraps.
 * Measured by eye from the photos and video.
 *
 * Two stiles stand in front: a flat one on the left, and on the right a thicker one that
 * leans out and ends in a steep cut well above the top. The top and bottom rails sit behind
 * the stiles and run past them, the top rail ending in angled tips on both sides. Every board
 * shows its own grain, running along its length.
 *
 * The poster is drawn as a loose impression of the staircase, not a copy of the photograph.
 *
 * Units are metres; the wall is z = 0, +z points into the room. The frame is centred on y = 0.
 */

type Board = {
  /** outline in the board's own frame: x along the grain, y across it */
  outline: [number, number][];
  /** where the board's local origin lands on the wall, and its angle (radians) */
  at: [number, number];
  angle: number;
  /** front and back faces, measured from the wall */
  z: [number, number];
  seed: number;
};

const RAIL_Z: [number, number] = [0.004, 0.022];
const STILE_Z: [number, number] = [0.004, 0.04];

const boards: Board[] = [
  // left stile, 1¾" wide, top cut nearly square
  {
    outline: [[0, -0.023], [0.606, -0.023], [0.62, 0.023], [0, 0.023]],
    at: [-0.205, -0.318],
    angle: Math.PI / 2,
    z: STILE_Z,
    seed: 101,
  },
  // right stile, narrower, leaning out, with a long steep cut at the top
  {
    outline: [[0.006, -0.02], [0.6, -0.02], [0.665, 0.02], [0, 0.02]],
    at: [0.168, -0.306],
    angle: Math.PI / 2 - 0.07,
    z: [0.004, 0.044],
    seed: 202,
  },
  // top rail, angled tips poking out past both stiles
  {
    outline: [[-0.26, -0.018], [0.262, -0.018], [0.29, 0.018], [-0.244, 0.018]],
    at: [0, 0.255],
    angle: 0,
    z: RAIL_Z,
    seed: 303,
  },
  // bottom rail, a square stub out past the left stile, buried in the right one
  {
    outline: [[-0.25, -0.018], [0.18, -0.018], [0.18, 0.018], [-0.25, 0.018]],
    at: [0, -0.262],
    angle: 0,
    z: RAIL_Z,
    seed: 404,
  },
];

function boardGeometry(b: Board) {
  const shape = new THREE.Shape();
  b.outline.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  shape.closePath();
  const depth = b.z[1] - b.z[0];
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - 0.004,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 2,
  });
  // place it after extruding, so the UVs (and so the grain) follow the board's length
  geo.translate(0, 0, b.z[0] + 0.002);
  geo.applyMatrix4(new THREE.Matrix4().makeRotationZ(b.angle));
  geo.translate(b.at[0], b.at[1], 0);
  return geo;
}

/** the painted board covers this much length; every board here is shorter, so none shows a seam */
const PAINTED_LENGTH = 0.7;

function boardMaterial(b: Board) {
  const tex = cherryTexture(b.seed).clone();
  // UVs are in metres. Fit the board's whole length inside one copy of the painting, and show
  // the painting's full width across these narrow boards so the cathedral arches land on the face.
  const xs = b.outline.map(([x]) => x);
  const minX = Math.min(...xs);
  const spare = PAINTED_LENGTH - (Math.max(...xs) - minX);
  tex.repeat.set(1 / PAINTED_LENGTH, 1 / 0.06);
  tex.offset.set((-minX + spare * ((b.seed % 7) / 7)) / PAINTED_LENGTH, 0.5);
  tex.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.6, roughness: 0.42 });
}

/** a loose impression of the poster: stone wall, dark panelling, a twisting post and fanned treads */
function paintPoster() {
  const W = 512;
  const H = 700;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;

  const wall = g.createLinearGradient(0, 0, W, H);
  wall.addColorStop(0, "#8f8577");
  wall.addColorStop(0.5, "#c9bfae");
  wall.addColorStop(1, "#a59a88");
  g.fillStyle = wall;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(${Math.random() < 0.5 ? "90,80,70" : "230,222,205"},0.12)`;
    g.beginPath();
    g.ellipse(Math.random() * W, Math.random() * H, 20 + Math.random() * 50, 10 + Math.random() * 30, Math.random() * 3, 0, Math.PI * 2);
    g.fill();
  }

  // panelling on the left
  g.fillStyle = "#4a2a18";
  g.fillRect(0, 0, W * 0.22, H);
  for (let x = 8; x < W * 0.22; x += 16) {
    g.fillStyle = "rgba(20,10,4,0.5)";
    g.fillRect(x, 0, 2, H);
  }

  // the post, twisting up the middle
  g.strokeStyle = "#5a3520";
  g.lineCap = "round";
  g.lineWidth = 46;
  g.beginPath();
  g.moveTo(W * 0.55, H);
  g.bezierCurveTo(W * 0.48, H * 0.7, W * 0.62, H * 0.4, W * 0.56, 0);
  g.stroke();

  // treads fanning off the post
  for (let i = 0; i < 11; i++) {
    const y = H * (0.08 + i * 0.075);
    const right = i % 2 === 0;
    g.fillStyle = i % 3 ? "#7a4a2c" : "#93603a";
    g.beginPath();
    const px = W * (0.56 + Math.sin(i) * 0.02);
    g.moveTo(px, y);
    g.lineTo(right ? W * 0.95 : W * 0.25, y + 18);
    g.lineTo(right ? W * 0.93 : W * 0.27, y + 34);
    g.lineTo(px, y + 26);
    g.closePath();
    g.fill();
  }
  return c;
}

export default function CherryEsherickPosterFrame() {
  const parts = useMemo(() => {
    const poster = new THREE.CanvasTexture(paintPoster());
    poster.colorSpace = THREE.SRGBColorSpace;
    return {
      boards: boards.map((b) => ({ geo: boardGeometry(b), mat: boardMaterial(b) })),
      posterMat: new THREE.MeshStandardMaterial({ map: poster, roughness: 0.3 }),
    };
  }, []);

  return (
    // lifted so the frame's bottom sits at y = 0, like the other pieces' feet
    <group position={[0, 0.32, 0]}>
      <mesh position={[-0.008, -0.004, 0.003]} material={parts.posterMat} receiveShadow>
        <planeGeometry args={[0.38, 0.52]} />
      </mesh>
      {parts.boards.map((b, i) => (
        <mesh key={i} geometry={b.geo} material={b.mat} castShadow receiveShadow />
      ))}
    </group>
  );
}
