"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MathUtils } from "three";
import type { Group } from "three";
import { plateGeometry } from "@/components/three/conveyor-scene";
import { useFoodTexture } from "@/components/three/use-food-texture";

export type SignatureDish = {
  number: string;
  title: string;
  image: string | null;
  alt: string;
};

const CAMERA_ZOOM = 160;

function DishTexture({ image }: { image: string }) {
  const texture = useFoodTexture(image);

  return (
    <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[0.335, 64]} />
      <meshPhysicalMaterial map={texture} color="#ffffff" roughness={0.55} clearcoat={0.16} />
    </mesh>
  );
}

function SignaturePlates({
  dishes,
  reducedMotion,
  activeIndex,
}: {
  dishes: SignatureDish[];
  reducedMotion: boolean;
  activeIndex: number;
}) {
  const plateRefs = useRef<(Group | null)[]>([]);
  const hoverScales = useRef<number[]>([1, 1]);
  const width = useThree((state) => state.size.width / CAMERA_ZOOM);
  const scale = width * 0.42;
  const xSpacing = width * 0.25;
  const elapsed = useRef(0);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const step = Math.min(delta, 0.05);
    elapsed.current += step;
    plateRefs.current.forEach((plate, index) => {
      if (!plate) return;
      const targetScale = activeIndex === index ? 1.055 : 1;
      hoverScales.current[index] = MathUtils.damp(
        hoverScales.current[index] ?? 1,
        targetScale,
        7,
        step,
      );
      plate.scale.setScalar(scale * hoverScales.current[index]);
      plate.rotation.z = MathUtils.damp(
        plate.rotation.z,
        Math.sin(elapsed.current * 0.34 + index * 1.2) * 0.008,
        3,
        step,
      );
    });
  });

  const shadowScale = width * 0.9;

  return (
    <>
      <Environment resolution={96}>
        <Lightformer form="rect" intensity={2.8} position={[0, 4, 3]} scale={[7, 2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={1.7} position={[-4, 2, 1]} rotation={[0, Math.PI / 2, 0]} scale={[3, 4, 1]} color="#f09030" />
        <Lightformer form="rect" intensity={1.5} position={[4, 2, -1]} rotation={[0, -Math.PI / 2, 0]} scale={[3, 4, 1]} color="#ffffff" />
      </Environment>
      <ambientLight intensity={0.68} />
      <directionalLight castShadow position={[0, 5, 6]} intensity={1.7} color="#ffffff" />
      {dishes.map((dish, index) => (
        <group
          key={index}
          ref={(plate) => { plateRefs.current[index] = plate; }}
          position={[(index === 0 ? -1 : 1) * xSpacing, -scale * 0.2, 0]}
          scale={scale}
        >
          <mesh geometry={plateGeometry} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#ffffff"
              metalness={0.02}
              roughness={0.22}
              clearcoat={0.92}
              clearcoatRoughness={0.14}
            />
          </mesh>
          <mesh position={[0, 0.088, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[0.335, 64]} />
            <meshPhysicalMaterial color="#ffffff" roughness={0.42} clearcoat={0.25} />
          </mesh>
          {dish.image && <DishTexture image={dish.image} />}
          <mesh position={[0, 0.126, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.426, 0.008, 8, 72]} />
            <meshPhysicalMaterial
              color="#f09030"
              metalness={0.72}
              roughness={0.28}
              clearcoat={0.4}
            />
          </mesh>
        </group>
      ))}
      <ContactShadows
        position={[0, -scale * 0.2 - 0.035, 0]}
        opacity={0.28}
        scale={shadowScale}
        blur={2.1}
        far={2.2}
        color="#111112"
      />
    </>
  );
}

function CameraAim() {
  const camera = useThree((state) => state.camera);

  useLayoutEffect(() => {
    camera.position.set(0, 1.45, 10);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  return null;
}

export default function SignatureScene({
  dishes,
  reducedMotion,
  activeIndex,
}: {
  dishes: SignatureDish[];
  reducedMotion: boolean;
  activeIndex: number;
}) {
  const [mobile, setMobile] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(false);
  const [visible, setVisible] = useState(false);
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
    <div ref={containerRef} className="signature-canvas" aria-hidden="true">
      {webglAvailable ? (
        <Canvas
          orthographic
          camera={{ position: [0, 1.45, 10], zoom: CAMERA_ZOOM, near: 0.1, far: 100 }}
          dpr={mobile ? [1, 1.35] : [1, 1.7]}
          frameloop={!visible || reducedMotion ? "demand" : "always"}
          gl={{ antialias: !mobile, alpha: true, powerPreference: "high-performance" }}
          shadows
        >
          <CameraAim />
          <SignaturePlates
            dishes={dishes}
            reducedMotion={reducedMotion}
            activeIndex={activeIndex}
          />
        </Canvas>
      ) : (
        <div className="signature-plate-fallback">
          <span />
          <span />
        </div>
      )}
    </div>
  );
}
