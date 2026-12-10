"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { MutableRefObject } from "react";
import {
  Color,
  LatheGeometry,
  MathUtils,
  MeshStandardMaterial,
  Object3D,
  Vector2,
  Vector3,
} from "three";
import { formatPrice } from "@/data/menu";
import type { ConveyorMenuItem } from "@/data/menu";
import type { Group, InstancedMesh, Mesh } from "three";
import { useFoodTexture } from "@/components/three/use-food-texture";

const BELT_SEGMENT_COUNT = 52;
const BELT_SEGMENT_SPACING = 0.46;
const BELT_LENGTH = BELT_SEGMENT_COUNT * BELT_SEGMENT_SPACING;
const BELT_SPEED = 0.48;
const PLATE_HEIGHT = 0.068;

export const plateGeometry = new LatheGeometry([
  new Vector2(0, 0),
  new Vector2(0.24, 0),
  new Vector2(0.33, 0.012),
  new Vector2(0.39, 0.035),
  new Vector2(0.445, 0.075),
  new Vector2(0.46, 0.105),
  new Vector2(0.45, 0.125),
  new Vector2(0.425, 0.12),
  new Vector2(0.405, 0.094),
  new Vector2(0.37, 0.06),
  new Vector2(0.32, 0.042),
  new Vector2(0.24, 0.04),
  new Vector2(0, 0.04),
], 72);

function wrapPosition(value: number, length: number) {
  return ((value % length) + length) % length - length / 2;
}

function BeltSegments({ paused }: { paused: boolean }) {
  const segments = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const elapsed = useRef(0);
  const segmentColors = useMemo(
    () => [new Color("#111112"), new Color("#1a1a1d"), new Color("#18181a")],
    [],
  );

  useLayoutEffect(() => {
    if (!segments.current) return;
    for (let index = 0; index < BELT_SEGMENT_COUNT; index += 1) {
      segments.current.setColorAt(index, segmentColors[index % segmentColors.length]);
      dummy.position.set(
        wrapPosition(index * BELT_SEGMENT_SPACING, BELT_LENGTH),
        0.015,
        0,
      );
      dummy.updateMatrix();
      segments.current.setMatrixAt(index, dummy.matrix);
    }
    if (segments.current.instanceColor) segments.current.instanceColor.needsUpdate = true;
    segments.current.instanceMatrix.needsUpdate = true;
  }, [dummy, segmentColors]);

  useFrame((_, delta) => {
    if (paused || !segments.current) return;
    elapsed.current += Math.min(delta, 0.05);
    const offset = (elapsed.current * BELT_SPEED) % BELT_SEGMENT_SPACING;
    for (let index = 0; index < BELT_SEGMENT_COUNT; index += 1) {
      dummy.position.set(
        wrapPosition(index * BELT_SEGMENT_SPACING - offset, BELT_LENGTH),
        0.015,
        0,
      );
      dummy.updateMatrix();
      segments.current.setMatrixAt(index, dummy.matrix);
    }
    segments.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={segments} args={[undefined, undefined, BELT_SEGMENT_COUNT]} castShadow receiveShadow>
      <boxGeometry args={[0.42, 0.09, 2.5]} />
      <meshStandardMaterial color="#ffffff" metalness={0.12} roughness={0.78} />
    </instancedMesh>
  );
}

function ConveyorFrame({ paused }: { paused: boolean }) {
  const rollerRefs = useRef<(Mesh | null)[]>([]);
  const elapsed = useRef(0);
  const rollerCount = 24;
  const rollerSpacing = BELT_LENGTH / rollerCount;

  useFrame((_, delta) => {
    if (paused) return;
    elapsed.current += Math.min(delta, 0.05);
    const rotation = (elapsed.current * BELT_SPEED) / 0.17;
    rollerRefs.current.forEach((roller) => {
      if (roller) roller.rotation.z = rotation;
    });
  });

  return (
    <group>
      {[-1.36, 1.36].map((z) => (
        <mesh key={`rail-${z}`} position={[0, 0.1, z]} castShadow receiveShadow>
          <boxGeometry args={[BELT_LENGTH + 0.5, 0.12, 0.1]} />
          <meshPhysicalMaterial
            color="#ffffff"
            metalness={0.84}
            roughness={0.23}
            clearcoat={0.62}
          />
        </mesh>
      ))}
      {Array.from({ length: rollerCount }, (_, index) => {
        const x = (index - (rollerCount - 1) / 2) * rollerSpacing;
        return (
          <mesh
            key={`roller-${index}`}
            ref={(mesh) => { rollerRefs.current[index] = mesh; }}
            position={[x, -0.085, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[0.17, 0.17, 2.55, 24]} />
            <meshPhysicalMaterial color="#f09030" metalness={0.78} roughness={0.27} />
          </mesh>
        );
      })}
      {[-1, 1].map((z) => (
        <group key={`supports-${z}`}>
          {[-10, -6, -2, 2, 6, 10].map((x) => (
            <mesh key={`${x}-${z}`} position={[x, -0.46, z * 0.88]} castShadow receiveShadow>
              <cylinderGeometry args={[0.045, 0.055, 1.12, 16]} />
              <meshStandardMaterial color="#ffffff" metalness={0.68} roughness={0.34} />
            </mesh>
          ))}
          <mesh position={[0, -0.74, z * 0.88]} castShadow receiveShadow>
            <boxGeometry args={[BELT_LENGTH + 0.4, 0.09, 0.11]} />
            <meshStandardMaterial color="#111112" metalness={0.58} roughness={0.46} />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((z) => (
        <mesh key={`lower-rail-${z}`} position={[0, -0.52, z * 0.72]} castShadow receiveShadow>
          <boxGeometry args={[BELT_LENGTH, 0.09, 0.09]} />
          <meshStandardMaterial color="#e82030" metalness={0.56} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function PlateFood({ image }: { image: string }) {
  const texture = useFoodTexture(image);

  return (
    <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[0.335, 56]} />
      <meshPhysicalMaterial map={texture} color="#ffffff" roughness={0.52} clearcoat={0.12} />
    </mesh>
  );
}

function MovingPlate({
  item,
  index,
  paused,
  reducedMotion,
  elapsed,
  hoveredIndex,
  spacing,
}: {
  item: ConveyorMenuItem;
  index: number;
  paused: boolean;
  reducedMotion: boolean;
  elapsed: MutableRefObject<number>;
  hoveredIndex: MutableRefObject<number | null>;
  spacing: number;
}) {
  const plate = useRef<Group>(null);
  const rim = useRef<Mesh>(null);
  const scale = useRef(1);
  const roughness = 0.17 + (index % 4) * 0.025;
  const invalidate = useThree((state) => state.invalidate);

  useFrame((_, delta) => {
    if (!plate.current) return;
    const step = Math.min(delta, 0.05);
    if (!paused && !reducedMotion) {
      const x = wrapPosition(index * spacing - elapsed.current * BELT_SPEED, BELT_LENGTH);
      plate.current.position.set(x, PLATE_HEIGHT, 0);
    }

    const isHovered = hoveredIndex.current === index;
    const targetScale = !reducedMotion && isHovered ? 1.055 : 1;
    scale.current = MathUtils.damp(scale.current, targetScale, 7, step);
    plate.current.scale.setScalar(scale.current);
    if (rim.current) {
      const material = rim.current.material;
      if (material instanceof MeshStandardMaterial) {
        material.emissiveIntensity = MathUtils.damp(
          material.emissiveIntensity,
          isHovered ? 0.42 : 0.08,
          8,
          step,
        );
      }
    }

    const rimMaterial = rim.current?.material;
    const targetEmissive = isHovered ? 0.42 : 0.08;
    const rimNeedsUpdate = rimMaterial instanceof MeshStandardMaterial
      && Math.abs(rimMaterial.emissiveIntensity - targetEmissive) > 0.01;

    if (Math.abs(scale.current - targetScale) > 0.001 || rimNeedsUpdate) {
      invalidate();
    }
  });

  return (
    <group
      ref={plate}
      position={[
        wrapPosition(index * spacing, BELT_LENGTH),
        PLATE_HEIGHT,
        0,
      ]}
    >
      <mesh geometry={plateGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#ffffff"
          metalness={0.025}
          roughness={roughness}
          clearcoat={0.84}
          clearcoatRoughness={0.17}
        />
      </mesh>
      <mesh position={[0, 0.116, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow ref={rim}>
        <torusGeometry args={[0.433, 0.009, 8, 72]} />
        <meshStandardMaterial
          color="#f09030"
          metalness={0.78}
          roughness={0.28}
          emissive="#e82030"
          emissiveIntensity={0.08}
        />
      </mesh>
      {item.image && (
        <Suspense fallback={null}>
          <PlateFood image={item.image} />
        </Suspense>
      )}
    </group>
  );
}

function KitchenEnvironment({ mobile }: { mobile: boolean }) {
  return (
    <>
      <Environment resolution={mobile ? 64 : 128}>
        <Lightformer form="rect" intensity={3.1} position={[0, 5, 1]} scale={[8, 2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={2.2} position={[-5, 2, 1]} rotation={[0, Math.PI / 2, 0]} scale={[4, 4, 1]} color="#f09030" />
        <Lightformer form="rect" intensity={2.4} position={[4, 2, -1]} rotation={[0, -Math.PI / 2, 0]} scale={[4, 4, 1]} color="#ffffff" />
      </Environment>
      <ambientLight intensity={0.55} />
      <directionalLight
        castShadow
        position={[3, 6, 5]}
        intensity={2}
        color="#ffffff"
        shadow-mapSize={mobile ? [512, 512] : [1024, 1024]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.00015}
      />
      <pointLight position={[-4, 2, 2]} intensity={1.3} color="#e82030" />
    </>
  );
}

function ConveyorInteractionPlane({
  items,
  plateCount,
  plateSpacing,
  elapsed,
  hoveredIndex,
  onHover,
}: {
  items: ConveyorMenuItem[];
  plateCount: number;
  plateSpacing: number;
  elapsed: MutableRefObject<number>;
  hoveredIndex: MutableRefObject<number | null>;
  onHover: (item: ConveyorMenuItem | null) => void;
}) {
  const camera = useThree((state) => state.camera);
  const viewport = useThree((state) => state.viewport);
  const invalidate = useThree((state) => state.invalidate);
  const projectedPosition = useMemo(() => new Vector3(), []);
  const currentHover = useRef<number | null>(null);

  const findPlate = (pointerX: number, pointerY: number) => {
    let nearestIndex: number | null = null;
    let nearestDistance = 0.62;

    for (let index = 0; index < plateCount; index += 1) {
      const x = wrapPosition(index * plateSpacing - elapsed.current * BELT_SPEED, BELT_LENGTH);
      projectedPosition
        .set(x, PLATE_HEIGHT + 0.12, 0)
        .project(camera);
      const dx = (projectedPosition.x - pointerX) * viewport.width / 2;
      const dy = (projectedPosition.y - pointerY) * viewport.height / 2;
      const distance = Math.hypot(dx, dy);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    }

    return nearestIndex;
  };

  const updateHover = (pointerX: number, pointerY: number) => {
    const index = findPlate(pointerX, pointerY);
    if (index === currentHover.current) return;
    currentHover.current = index;
    hoveredIndex.current = index;
    onHover(index === null ? null : items[index % items.length]);
    invalidate();
  };

  return (
    <mesh
      position={[0, 0.85, 4]}
      onPointerMove={(event) => {
        event.stopPropagation();
        updateHover(event.pointer.x, event.pointer.y);
      }}
      onPointerOut={(event) => {
        event.stopPropagation();
        updateHover(Number.NaN, Number.NaN);
      }}
    >
      <planeGeometry args={[100, 100]} />
      <meshBasicMaterial transparent opacity={0} colorWrite={false} depthWrite={false} />
    </mesh>
  );
}

function Conveyor({
  items,
  paused,
  reducedMotion,
  onHover,
  mobile,
}: {
  items: ConveyorMenuItem[];
  paused: boolean;
  reducedMotion: boolean;
  onHover: (item: ConveyorMenuItem | null) => void;
  mobile: boolean;
}) {
  const viewportWidth = useThree((state) => state.viewport.width);
  const targetPlateSpacing = Math.max(viewportWidth / 5, 0.5);
  const plateCount = Math.max(1, Math.round(BELT_LENGTH / targetPlateSpacing));
  const plateSpacing = BELT_LENGTH / plateCount;
  const elapsed = useRef(0);
  const hoveredIndex = useRef<number | null>(null);
  const plates = useMemo(
    () => Array.from({ length: plateCount }, (_, index) => items[index % items.length]),
    [items, plateCount],
  );

  useFrame((_, delta) => {
    if (!paused && !reducedMotion) elapsed.current += Math.min(delta, 0.05);
  });

  return (
    <>
      <KitchenEnvironment mobile={mobile} />
      <mesh position={[0, -1.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 13]} />
        <meshStandardMaterial color="#111112" roughness={0.94} />
      </mesh>
      <BeltSegments paused={paused || reducedMotion} />
      <ConveyorFrame paused={paused || reducedMotion} />
      <ConveyorInteractionPlane
        items={items}
        plateCount={plateCount}
        plateSpacing={plateSpacing}
        elapsed={elapsed}
        hoveredIndex={hoveredIndex}
        onHover={onHover}
      />
      {plates.map((item, index) => (
        <MovingPlate
          key={index}
          item={item}
          index={index}
          paused={paused}
          reducedMotion={reducedMotion}
          elapsed={elapsed}
          hoveredIndex={hoveredIndex}
          spacing={plateSpacing}
        />
      ))}
      <ContactShadows
        position={[0, -1.04, 0]}
        opacity={0.38}
        scale={20}
        blur={2.5}
        far={2.8}
        color="#111112"
      />
    </>
  );
}

function StaticFallback({
  items,
  onSelect,
  onHover,
}: {
  items: ConveyorMenuItem[];
  onSelect: (item: ConveyorMenuItem) => void;
  onHover: (item: ConveyorMenuItem | null) => void;
}) {
  return (
    <div className="conveyor-webgl-fallback" role="group" aria-label="Moving menu conveyor">
      <div className="fallback-rail">
        {Array.from({ length: 5 }, (_, index) => items[index % items.length]).map((item, index) => (
          <button
            className="fallback-plate"
            key={`${item.category}-${index}`}
            type="button"
            aria-label={`View details for ${item.name}, ${formatPrice(item.price)}`}
            onPointerEnter={() => onHover(item)}
            onPointerLeave={() => onHover(null)}
            onFocus={() => onHover(item)}
            onBlur={() => onHover(null)}
            onClick={() => onSelect(item)}
          />
        ))}
      </div>
      <div className="fallback-frame" />
    </div>
  );
}

export default function ConveyorScene({
  items,
  paused,
  reducedMotion,
  onSelect,
  onHover,
}: {
  items: ConveyorMenuItem[];
  paused: boolean;
  reducedMotion: boolean;
  onSelect: (item: ConveyorMenuItem) => void;
  onHover: (item: ConveyorMenuItem | null) => void;
}) {
  const [webglAvailable, setWebglAvailable] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mobile, setMobile] = useState(false);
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
    <div ref={containerRef} className="conveyor-canvas" aria-hidden="true">
      {webglAvailable ? (
        <Canvas
          camera={{
            position: [0, 1.45, 10],
            fov: mobile ? 35 : 34,
          }}
          dpr={mobile ? [1, 1.3] : [1, 1.75]}
          frameloop={!visible || paused || reducedMotion ? "demand" : "always"}
          gl={{ antialias: !mobile, alpha: true, powerPreference: "high-performance" }}
          shadows
        >
          <Conveyor
            items={items}
            paused={paused || !visible}
            reducedMotion={reducedMotion}
            onHover={onHover}
            mobile={mobile}
          />
        </Canvas>
      ) : (
        <StaticFallback items={items} onSelect={onSelect} onHover={onHover} />
      )}
    </div>
  );
}
