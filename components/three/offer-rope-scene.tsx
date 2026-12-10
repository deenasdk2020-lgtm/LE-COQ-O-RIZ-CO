"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CatmullRomCurve3,
  DoubleSide,
  MathUtils,
  PlaneGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import type { Group } from "three";

const CAMERA_ZOOM = 160;

function PaperGeometry({ width, height }: { width: number; height: number }) {
  const geometry = useMemo(() => {
    const paper = new PlaneGeometry(width, height, 12, 16);
    const position = paper.attributes.position;
    for (let index = 0; index < position.count; index += 1) {
      const x = position.getX(index);
      const y = position.getY(index);
      position.setZ(index, Math.sin(x * 2.4) * 0.008 + Math.sin(y * 1.8) * 0.004);
    }
    position.needsUpdate = true;
    paper.computeVertexNormals();
    return paper;
  }, [height, width]);

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshPhysicalMaterial
        color="#ffffff"
        roughness={0.94}
        metalness={0}
        clearcoat={0.04}
        side={DoubleSide}
      />
    </mesh>
  );
}

function HangingPaper({
  x,
  ropeY,
  paperWidth,
  paperHeight,
  index,
  reducedMotion,
}: {
  x: number;
  ropeY: number;
  paperWidth: number;
  paperHeight: number;
  index: number;
  reducedMotion: boolean;
}) {
  const hanging = useRef<Group>(null);
  const sway = useRef(0);
  const cordLength = 0.38;

  useFrame((state, delta) => {
    if (reducedMotion || !hanging.current) return;
    const step = Math.min(delta, 0.05);
    const target = Math.sin(state.clock.elapsedTime * 0.58 + index * 1.1) * 0.035;
    sway.current = MathUtils.damp(sway.current, target, 2.8, step);
    hanging.current.rotation.z = sway.current;
  });

  return (
    <group ref={hanging} position={[x, ropeY, 0]}>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * paperWidth * 0.31, 0, 0.03]}>
          <mesh position={[0, -cordLength / 2, 0]}>
            <cylinderGeometry args={[0.009, 0.009, cordLength, 8]} />
            <meshStandardMaterial color="#d7c6a9" roughness={0.88} />
          </mesh>
          <mesh position={[0, -cordLength, 0.01]} castShadow>
            <boxGeometry args={[0.07, 0.11, 0.035]} />
            <meshPhysicalMaterial color="#e82030" metalness={0.58} roughness={0.36} />
          </mesh>
        </group>
      ))}
      <group position={[0, -cordLength - paperHeight / 2, 0]}>
        <PaperGeometry width={paperWidth} height={paperHeight} />
        <mesh position={[0, 0, -0.012]} castShadow receiveShadow>
          <boxGeometry args={[paperWidth, paperHeight, 0.025]} />
          <meshStandardMaterial color="#e8dcc7" roughness={0.96} />
        </mesh>
      </group>
    </group>
  );
}

function Rope({ reducedMotion }: { reducedMotion: boolean }) {
  const rope = useRef<Group>(null);
  const width = useThree((state) => state.size.width / CAMERA_ZOOM);
  const ropeY = 1.1;
  const paperWidth = width * 0.42;
  const paperHeight = width < 3 ? 1.45 : 2.05;
  const hangers = useMemo(
    () => [-width * 0.25, width * 0.25],
    [width],
  );
  const ropeGeometry = useMemo(() => {
    const halfWidth = width * 0.48;
    const curve = new CatmullRomCurve3([
      new Vector3(-halfWidth, ropeY + 0.35, 0),
      new Vector3(-halfWidth * 0.48, ropeY + 0.12, 0),
      new Vector3(0, ropeY - 0.08, 0),
      new Vector3(halfWidth * 0.48, ropeY + 0.12, 0),
      new Vector3(halfWidth, ropeY + 0.35, 0),
    ]);
    return new TubeGeometry(curve, 72, 0.025, 8, false);
  }, [ropeY, width]);

  useFrame((state, delta) => {
    if (reducedMotion || !rope.current) return;
    const step = Math.min(delta, 0.05);
    rope.current.rotation.z = MathUtils.damp(
      rope.current.rotation.z,
      Math.sin(state.clock.elapsedTime * 0.32) * 0.012,
      2.4,
      step,
    );
    rope.current.position.y = MathUtils.damp(
      rope.current.position.y,
      Math.sin(state.clock.elapsedTime * 0.45) * 0.02,
      2.4,
      step,
    );
  });

  return (
    <group ref={rope}>
      <mesh geometry={ropeGeometry} castShadow receiveShadow>
        <meshStandardMaterial color="#8c5734" roughness={0.9} />
      </mesh>
      {hangers.map((x, index) => (
        <HangingPaper
          key={index}
          x={x}
          ropeY={ropeY + 0.15}
          paperWidth={paperWidth}
          paperHeight={paperHeight}
          index={index}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}

export default function OfferRopeScene({ reducedMotion }: { reducedMotion: boolean }) {
  const [mobile, setMobile] = useState(false);
  const [visible, setVisible] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const probe = document.createElement("canvas");
    setWebglAvailable(Boolean(probe.getContext("webgl2") || probe.getContext("webgl")));
    const query = window.matchMedia("(max-width: 639px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="offer-rope-canvas" aria-hidden="true">
      {webglAvailable ? (
        <Canvas
          orthographic
          camera={{ position: [0, 0, 10], zoom: CAMERA_ZOOM, near: 0.1, far: 100 }}
          dpr={mobile ? [1, 1.3] : [1, 1.6]}
          frameloop={!visible || reducedMotion ? "demand" : "always"}
          gl={{ antialias: !mobile, alpha: true, powerPreference: "high-performance" }}
          shadows
        >
          <ambientLight intensity={0.72} />
          <directionalLight
            castShadow
            position={[0, 4, 5]}
            intensity={1.4}
            color="#ffffff"
            shadow-mapSize={mobile ? [256, 256] : [512, 512]}
          />
          <Rope reducedMotion={reducedMotion} />
        </Canvas>
      ) : (
        <div className="offer-rope-fallback" />
      )}
    </div>
  );
}
