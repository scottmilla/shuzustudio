"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, OrbitControls, useCursor } from "@react-three/drei";
import type { PieceModel } from "@/lib/furniture";
import { FurnitureModel, modelFrame, type Frame } from "./models";

/**
 * One piece of furniture floating in the astral sky. Drag to turn it; tap it to open its photos.
 * The WebGL canvas only exists while the stage is near the viewport, so a long portfolio
 * never holds more than a couple of GPU contexts at once.
 */

type Props = { model: PieceModel; href: string; label: string; className?: string };

/** pointer travel (px) below which a press counts as a tap rather than a drag */
const TAP_SLOP = 6;

function Piece({ model, frame, onOpen }: { model: PieceModel; frame: Frame; onOpen: () => void }) {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta <= TAP_SLOP) onOpen();
  };
  return (
    <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.35} floatingRange={[-0.02, 0.02]}>
      <group
        position={[0, -frame.height / 2, 0]}
        onClick={onClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <FurnitureModel model={model} />
      </group>
    </Float>
  );
}

const CAMERA = [1.05, 0.55, 1.35] as const;

/** the piece CAMERA was tuned for; bigger pieces pull the camera back in proportion */
const REFERENCE_SPAN = 0.68;

/** pull the camera back for long pieces, and on tall, narrow screens so the whole piece fits across */
function FitCamera({ frame }: { frame: Frame }) {
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / s.size.height);
  useEffect(() => {
    const [x, y, z] = frame.view ?? CAMERA;
    const k = (frame.view ? 1 : Math.max(1, (0.8 * frame.span) / REFERENCE_SPAN)) * Math.max(1, 1.25 / aspect);
    camera.position.set(x * k, y * k, z * k);
  }, [aspect, camera, frame]);
  return null;
}

function Lights() {
  return (
    <>
      <hemisphereLight intensity={0.9} color="#ffe9d0" groundColor="#3a2a6a" />
      {/* warm key, like late sun */}
      <directionalLight
        position={[1.6, 2.4, 1.8]}
        intensity={4}
        color="#ffe2b8"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      {/* coloured rims from the sky: violet behind, rose to the side */}
      <pointLight position={[-1.4, 0.9, -1.2]} intensity={6} color="#9b8cff" distance={5} />
      <pointLight position={[1.5, 0.2, -1]} intensity={4} color="#ff8a9a" distance={5} />
      <Environment resolution={128} environmentIntensity={1.6}>
        <Lightformer form="ring" intensity={1.4} color="#ffe27a" position={[0, 3, 2]} scale={2} />
        <Lightformer form="rect" intensity={0.8} color="#6aa8ff" position={[-3, 1, -2]} scale={[3, 1, 1]} />
        <Lightformer form="rect" intensity={0.6} color="#ff7a8a" position={[3, 0, -1]} scale={[2, 2, 1]} />
      </Environment>
    </>
  );
}

export default function PieceStage({ model, href, label, className }: Props) {
  const router = useRouter();
  const frame = modelFrame(model);
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "60% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (near) router.prefetch(href);
  }, [near, href, router]);

  return (
    <div ref={box} className={className} role="img" aria-label={`${label}, a 3D model you can turn. Tap it to see photos.`}>
      {near && (
        <Canvas
          shadows="percentage"
          dpr={[1, 2]}
          camera={{ position: [...CAMERA], fov: 32, near: 0.05, far: 20 }}
          gl={{ alpha: true, antialias: true }}
          onPointerDown={() => setTouched(true)}
        >
          <FitCamera frame={frame} />
          <Suspense fallback={null}>
            <Lights />
            <Piece model={model} frame={frame} onOpen={() => router.push(href)} />
            <ContactShadows position={[0, -frame.height / 2 - 0.03, 0]} opacity={0.55} scale={Math.max(2.2, frame.span * 2.6)} blur={2.8} far={0.8} color="#1b1240" />
          </Suspense>
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            autoRotate={!touched}
            autoRotateSpeed={0.8}
            enableDamping
            minPolarAngle={0.35}
            maxPolarAngle={1.75}
            target={[0, -0.02, 0]}
          />
        </Canvas>
      )}
    </div>
  );
}
