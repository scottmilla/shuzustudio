"use client";

import { useGLTF } from "@react-three/drei";
import type { PieceModel } from "@/lib/furniture";
import YakiSugiSideTable from "./YakiSugiSideTable";
import WalnutLiftTopCoffeeTable from "./WalnutLiftTopCoffeeTable";
import WalnutYakiSugiCouchSideTables from "./WalnutYakiSugiCouchSideTables";
import CedarYakiSugiTvStand from "./CedarYakiSugiTvStand";
import CherryEsherickPosterFrame from "./CherryEsherickPosterFrame";
import TravelTray from "./TravelTray";

/** metres: the piece's height and its longest horizontal side, so the stage can frame it */
export type Frame = {
  height: number;
  span: number;
  /** where the camera starts, for pieces the usual three-quarter view doesn't suit */
  view?: readonly [number, number, number];
};

/** Hand-modelled pieces, keyed by the id used in lib/furniture.ts */
const procedural: Record<Extract<PieceModel, { kind: "procedural" }>["id"], { Component: React.ComponentType; frame: Frame }> = {
  "yaki-sugi-side-table": { Component: YakiSugiSideTable, frame: { height: 0.64, span: 0.68 } },
  // framed for the slab half-raised, so it fits both closed and open
  "walnut-lift-top-coffee-table": { Component: WalnutLiftTopCoffeeTable, frame: { height: 0.54, span: 1.17 } },
  "walnut-yaki-sugi-couch-side-tables": { Component: WalnutYakiSugiCouchSideTables, frame: { height: 0.62, span: 1.42 } },
  "cedar-yaki-sugi-tv-stand": { Component: CedarYakiSugiTvStand, frame: { height: 0.47, span: 1.95 } },
  "cherry-esherick-poster-frame": { Component: CherryEsherickPosterFrame, frame: { height: 0.66, span: 0.58 } },
  // small and flat, so look down on it from closer in
  "travel-tray": { Component: TravelTray, frame: { height: 0.04, span: 0.48, view: [-0.3, 0.72, 0.88] } },
};

const DEFAULT_FRAME: Frame = { height: 0.6, span: 0.7 };

export function modelFrame(model: PieceModel): Frame {
  return model.kind === "glb" ? (model.frame ?? DEFAULT_FRAME) : procedural[model.id].frame;
}

function Glb({ src, scale = 1 }: { src: string; scale?: number }) {
  const { scene } = useGLTF(src);
  return <primitive object={scene} scale={scale} />;
}

/** Renders any piece's model, standing on y = 0 */
export function FurnitureModel({ model }: { model: PieceModel }) {
  if (model.kind === "glb") return <Glb src={model.src} scale={model.scale} />;
  const { Component } = procedural[model.id];
  return <Component />;
}
