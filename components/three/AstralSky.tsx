"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * The astral realm behind the furniture: slow, cloudy lasur colours drifting over deep night.
 * Fixed to the viewport. It wakes as the visitor scrolls past the banner, and the clouds
 * keep turning as they scroll on.
 */

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uScroll;   // pages scrolled
  uniform float uReveal;   // 0 under the banner, 1 once past it
  uniform vec2 uRes;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 6; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 2.2;
    float t = uTime * 0.025;
    p.y -= uScroll * 0.35;

    // domain-warped clouds, layered like glazes
    vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
    vec2 r = vec2(fbm(p + 3.0 * q + vec2(1.7, 9.2) + t * 0.6), fbm(p + 3.0 * q + vec2(8.3, 2.8) - t * 0.4));
    float f = fbm(p + 2.5 * r);

    vec3 night  = vec3(0.051, 0.039, 0.125);
    vec3 indigo = vec3(0.20, 0.15, 0.45);
    vec3 violet = vec3(0.50, 0.43, 0.88);
    vec3 rose   = vec3(1.00, 0.48, 0.54);
    vec3 gold   = vec3(1.00, 0.86, 0.48);
    vec3 teal   = vec3(0.44, 0.84, 0.71);
    vec3 blue   = vec3(0.42, 0.66, 1.00);

    vec3 col = night;
    col = mix(col, indigo, smoothstep(0.15, 0.75, f));
    col = mix(col, violet, 0.6 * smoothstep(0.4, 1.0, length(q)));
    col = mix(col, blue,   0.35 * smoothstep(0.55, 0.9, r.y));
    col = mix(col, rose,   0.55 * smoothstep(0.5, 0.9, r.x) * (0.6 + 0.4 * sin(uScroll * 1.3 + 1.0)));
    col = mix(col, teal,   0.22 * smoothstep(0.7, 1.0, q.y));
    col = mix(col, gold,   0.6 * pow(smoothstep(0.55, 0.95, f), 2.0));

    // a soft light behind the centre, where the furniture floats
    float halo = exp(-dot(p * vec2(0.7, 1.0), p * vec2(0.7, 1.0)) * 0.9);
    col += vec3(1.0, 0.86, 0.62) * halo * 0.18;

    // faint stars in the dark between clouds
    vec2 sp = uv * uRes / 3.0;
    float s = step(0.9975, hash(floor(sp)));
    float tw = 0.5 + 0.5 * sin(uTime * 2.0 + hash(floor(sp) + 3.1) * 40.0);
    col += s * tw * (1.0 - smoothstep(0.3, 0.7, f)) * 0.8;

    // vignette
    col *= 1.0 - 0.45 * pow(length(uv - 0.5) * 1.3, 2.0);

    col = mix(night * 0.8 + col * 0.25, col, uReveal);
    gl_FragColor = vec4(col, 1.0);
  }
`;

function Sky() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uReveal: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
    }),
    [],
  );
  const target = useRef({ scroll: 0, reveal: 0 });

  useEffect(() => {
    const onScroll = () => {
      const pages = window.scrollY / window.innerHeight;
      target.current.scroll = pages;
      target.current.reveal = Math.min(1, Math.max(0, (pages - 0.25) / 0.6));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useFrame((state, dt) => {
    if (!mat.current) return;
    const u = mat.current.uniforms;
    u.uTime.value += dt;
    // ease towards the scroll position so the sky glides rather than jumps
    const k = 1 - Math.exp(-dt * 3);
    u.uScroll.value += (target.current.scroll - u.uScroll.value) * k;
    u.uReveal.value += (target.current.reveal - u.uReveal.value) * k;
    u.uRes.value.set(state.size.width, state.size.height);
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} depthWrite={false} />
    </mesh>
  );
}

export default function AstralSky() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      {/* soft clouds look the same at low resolution, and it keeps the GPU free for the furniture */}
      <Canvas dpr={0.6} gl={{ antialias: false, powerPreference: "low-power" }} camera={{ position: [0, 0, 1] }}>
        <Sky />
      </Canvas>
    </div>
  );
}
