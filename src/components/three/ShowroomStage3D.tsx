"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { Model3DStyle } from "@/types/vehicle";

export type CameraPreset = "hero" | "profile" | "front" | "rear" | "top";

export interface ShowroomStage3DProps {
  paintHex: string;
  bodyStyle: Model3DStyle;
  cameraPreset: CameraPreset;
  autoRotate: boolean;
  lightsOn: boolean;
  heightClass?: string;
}

const CAMERA_TARGETS: Record<
  CameraPreset,
  { pos: [number, number, number]; look: [number, number, number] }
> = {
  hero: { pos: [4.35, 1.85, 4.45], look: [0, 0.58, 0] },
  profile: { pos: [0.1, 1.35, 5.75], look: [0, 0.62, 0] },
  front: { pos: [5.4, 1.35, 0.45], look: [0, 0.58, 0] },
  rear: { pos: [-5.1, 1.55, -1.6], look: [0, 0.62, 0] },
  top: { pos: [2.8, 4.45, 3.3], look: [0, 0.45, 0] },
};

function createBodyProfileShape(style: Model3DStyle): THREE.Shape {
  const s = new THREE.Shape();

  if (style === "suv") {
    s.moveTo(-2.18, 0.36);
    s.lineTo(2.15, 0.36);
    s.quadraticCurveTo(2.3, 0.42, 2.26, 0.72);
    s.quadraticCurveTo(2.16, 0.96, 1.92, 1.02);
    s.lineTo(1.06, 1.1);
    s.quadraticCurveTo(0.86, 1.12, 0.66, 1.24);
    s.lineTo(0.18, 1.62);
    s.quadraticCurveTo(-0.08, 1.72, -0.58, 1.72);
    s.lineTo(-1.58, 1.66);
    s.quadraticCurveTo(-1.92, 1.6, -2.08, 1.22);
    s.lineTo(-2.24, 0.88);
    s.quadraticCurveTo(-2.28, 0.52, -2.18, 0.36);
  } else if (style === "truck") {
    s.moveTo(-2.35, 0.42);
    s.lineTo(2.28, 0.42);
    s.quadraticCurveTo(2.4, 0.52, 2.38, 0.92);
    s.quadraticCurveTo(2.26, 1.12, 1.96, 1.16);
    s.lineTo(1.02, 1.2);
    s.lineTo(0.55, 1.76);
    s.lineTo(-0.62, 1.78);
    s.lineTo(-0.74, 1.18);
    s.lineTo(-2.32, 1.15);
    s.lineTo(-2.38, 0.55);
  } else if (style === "van") {
    s.moveTo(-2.28, 0.34);
    s.lineTo(2.22, 0.34);
    s.quadraticCurveTo(2.34, 0.42, 2.3, 0.78);
    s.quadraticCurveTo(2.18, 1.02, 1.88, 1.08);
    s.lineTo(1.24, 1.16);
    s.lineTo(0.68, 1.72);
    s.lineTo(-1.85, 1.74);
    s.quadraticCurveTo(-2.15, 1.7, -2.26, 1.24);
    s.lineTo(-2.32, 0.46);
  } else if (style === "sedan") {
    s.moveTo(-2.24, 0.3);
    s.lineTo(2.22, 0.3);
    s.quadraticCurveTo(2.36, 0.38, 2.32, 0.64);
    s.quadraticCurveTo(2.22, 0.84, 1.95, 0.9);
    s.lineTo(1.04, 0.98);
    s.quadraticCurveTo(0.84, 1.02, 0.58, 1.18);
    s.lineTo(0.14, 1.48);
    s.quadraticCurveTo(-0.24, 1.54, -0.78, 1.48);
    s.lineTo(-1.42, 1.12);
    s.lineTo(-2.06, 1.02);
    s.quadraticCurveTo(-2.26, 0.96, -2.28, 0.52);
  } else {
    // Sleek Flagship Grand Tourer Coupe
    s.moveTo(-2.22, 0.28);
    s.lineTo(2.24, 0.28);
    s.quadraticCurveTo(2.4, 0.36, 2.36, 0.6);
    s.quadraticCurveTo(2.24, 0.8, 1.92, 0.86);
    s.lineTo(0.95, 0.94);
    s.quadraticCurveTo(0.7, 0.98, 0.42, 1.16);
    s.lineTo(-0.08, 1.42);
    s.quadraticCurveTo(-0.56, 1.48, -1.16, 1.24);
    s.lineTo(-1.92, 0.98);
    s.quadraticCurveTo(-2.22, 0.92, -2.28, 0.5);
  }

  s.closePath();
  return s;
}

function createGreenhouseShape(style: Model3DStyle): THREE.Shape {
  const s = new THREE.Shape();
  if (style === "suv") {
    s.moveTo(0.96, 1.08);
    s.lineTo(0.18, 1.62);
    s.quadraticCurveTo(-0.1, 1.71, -0.58, 1.71);
    s.lineTo(-1.55, 1.64);
    s.lineTo(-1.95, 1.12);
    s.closePath();
  } else if (style === "truck") {
    s.moveTo(0.95, 1.18);
    s.lineTo(0.54, 1.74);
    s.lineTo(-0.58, 1.76);
    s.lineTo(-0.68, 1.18);
    s.closePath();
  } else if (style === "van") {
    s.moveTo(1.16, 1.14);
    s.lineTo(0.66, 1.7);
    s.lineTo(-1.82, 1.71);
    s.lineTo(-2.06, 1.14);
    s.closePath();
  } else if (style === "sedan") {
    s.moveTo(0.95, 0.96);
    s.lineTo(0.14, 1.47);
    s.quadraticCurveTo(-0.24, 1.53, -0.78, 1.47);
    s.lineTo(-1.42, 1.04);
    s.closePath();
  } else {
    s.moveTo(0.86, 0.92);
    s.lineTo(-0.08, 1.41);
    s.quadraticCurveTo(-0.55, 1.46, -1.18, 1.18);
    s.lineTo(-1.58, 0.96);
    s.closePath();
  }
  return s;
}

function WheelAssembly({
  position,
  radius,
  spinRef,
}: {
  position: [number, number, number];
  radius: number;
  spinRef: React.MutableRefObject<number>;
}) {
  const wheelRef = useRef<THREE.Group>(null);
  const isRight = position[2] > 0;

  useFrame(() => {
    if (wheelRef.current) {
      wheelRef.current.rotation.z = -spinRef.current;
    }
  });

  const spokes = useMemo(() => [0, 1, 2, 3, 4], []);

  return (
    <group position={position}>
      {/* Fixed Brake Caliper in Prince Motors Burnished Gold */}
      <mesh position={[radius * 0.34, 0.04, isRight ? 0.04 : -0.04]}>
        <boxGeometry args={[0.14, 0.22, 0.1]} />
        <meshStandardMaterial
          color="#b08831"
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>

      {/* Rotating Tire + Forged Alloy Rim */}
      <group ref={wheelRef}>
        {/* Tire */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[radius, radius, 0.29, 40]} />
          <meshStandardMaterial color="#161918" roughness={0.82} metalness={0.08} />
        </mesh>

        {/* Outer Tire Sidewall Bevel */}
        <mesh position={[0, 0, isRight ? 0.14 : -0.14]}>
          <torusGeometry args={[radius * 0.8, 0.055, 16, 40]} />
          <meshStandardMaterial color="#1c201e" roughness={0.76} />
        </mesh>

        {/* Satin Machined Alloy Rim Barrel */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius * 0.72, radius * 0.72, 0.3, 36]} />
          <meshStandardMaterial
            color="#d8deda"
            metalness={0.92}
            roughness={0.18}
          />
        </mesh>

        {/* Inner Dark Backing */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius * 0.64, radius * 0.64, 0.24, 32]} />
          <meshStandardMaterial color="#232826" metalness={0.6} roughness={0.5} />
        </mesh>

        {/* 10-Spoke Twin-Split Forged Alloy Spokes */}
        {spokes.map((idx) => {
          const angle = (idx / spokes.length) * Math.PI * 2;
          return (
            <group key={idx} rotation={[0, 0, angle]}>
              <mesh
                position={[0, radius * 0.33, isRight ? 0.142 : -0.142]}
                rotation={[0, 0, 0.12]}
              >
                <boxGeometry args={[0.038, radius * 0.62, 0.032]} />
                <meshStandardMaterial
                  color="#eef2ef"
                  metalness={0.94}
                  roughness={0.14}
                />
              </mesh>
              <mesh
                position={[0, radius * 0.33, isRight ? 0.142 : -0.142]}
                rotation={[0, 0, -0.12]}
              >
                <boxGeometry args={[0.038, radius * 0.62, 0.032]} />
                <meshStandardMaterial
                  color="#eef2ef"
                  metalness={0.94}
                  roughness={0.14}
                />
              </mesh>
            </group>
          );
        })}

        {/* Centre Hub Cap in Emerald + Gold Ring */}
        <mesh
          position={[0, 0, isRight ? 0.155 : -0.155]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.085, 0.085, 0.022, 24]} />
          <meshStandardMaterial
            color="#023016"
            metalness={0.7}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0, 0, isRight ? 0.165 : -0.165]}>
          <torusGeometry args={[0.082, 0.012, 12, 24]} />
          <meshStandardMaterial
            color="#c9a043"
            metalness={0.95}
            roughness={0.15}
          />
        </mesh>
      </group>
    </group>
  );
}

function SculptedVehicle({
  paintHex,
  bodyStyle,
  lightsOn,
}: {
  paintHex: string;
  bodyStyle: Model3DStyle;
  lightsOn: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const paintMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const spinRef = useRef(0);
  const targetColor = useMemo(() => new THREE.Color(paintHex), [paintHex]);

  const wheelRadius =
    bodyStyle === "truck" ? 0.45 : bodyStyle === "suv" ? 0.42 : 0.37;
  const wheelY = wheelRadius + 0.02;
  const frontX = bodyStyle === "truck" ? 1.52 : 1.42;
  const rearX = bodyStyle === "truck" ? -1.48 : -1.38;
  const halfTrack = bodyStyle === "truck" ? 0.94 : 0.89;
  const bodyWidth = bodyStyle === "truck" ? 1.72 : 1.62;
  const cabinWidth = bodyStyle === "truck" ? 1.46 : 1.38;

  const { bodyGeo, cabinGeo } = useMemo(() => {
    const bodyShape = createBodyProfileShape(bodyStyle);
    const bGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: bodyWidth,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.085,
      bevelSegments: 8,
      curveSegments: 28,
    });
    bGeo.translate(0, 0, -bodyWidth / 2);

    const glassShape = createGreenhouseShape(bodyStyle);
    const cGeo = new THREE.ExtrudeGeometry(glassShape, {
      depth: cabinWidth,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.04,
      bevelSegments: 6,
      curveSegments: 24,
    });
    cGeo.translate(0, 0, -cabinWidth / 2);

    return { bodyGeo: bGeo, cabinGeo: cGeo };
  }, [bodyStyle, bodyWidth, cabinWidth]);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      cabinGeo.dispose();
    };
  }, [bodyGeo, cabinGeo]);

  useFrame((state, delta) => {
    if (paintMatRef.current) {
      paintMatRef.current.color.lerp(targetColor, Math.min(1, delta * 5.5));
    }
    if (groupRef.current) {
      // Subtle suspended luxury breathing float
      groupRef.current.position.y =
        0.04 + Math.sin(state.clock.elapsedTime * 1.15) * 0.008;
    }
    spinRef.current += delta * 0.35;
  });

  const noseX = bodyStyle === "truck" ? 2.39 : 2.34;
  const tailX = bodyStyle === "truck" ? -2.37 : -2.28;
  const lightY =
    bodyStyle === "truck" ? 0.9 : bodyStyle === "suv" ? 0.84 : 0.68;

  return (
    <group ref={groupRef} position={[0, 0.04, 0]}>
      {/* Main Sculpted Clearcoat Body */}
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          ref={paintMatRef}
          color={paintHex}
          metalness={0.72}
          roughness={0.17}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
          reflectivity={1}
          envMapIntensity={1.65}
        />
      </mesh>

      {/* Panoramic Tinted Greenhouse Glass */}
      <mesh geometry={cabinGeo} position={[0, 0.025, 0]}>
        <meshPhysicalMaterial
          color="#0a1610"
          metalness={0.2}
          roughness={0.05}
          clearcoat={1.0}
          clearcoatRoughness={0.03}
          envMapIntensity={2.1}
        />
      </mesh>

      {/* Dark Underbody Aerodynamic Diffuser & Side Skirts */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[4.25, 0.14, bodyWidth + 0.08]} />
        <meshStandardMaterial color="#121715" roughness={0.6} metalness={0.35} />
      </mesh>

      {/* Burnished Gold Side Accent Beltline Molding */}
      <mesh position={[-0.04, lightY + 0.15, bodyWidth / 2 + 0.135]}>
        <boxGeometry args={[2.95, 0.024, 0.015]} />
        <meshStandardMaterial
          color="#c9a043"
          metalness={0.94}
          roughness={0.18}
        />
      </mesh>
      <mesh position={[-0.04, lightY + 0.15, -(bodyWidth / 2 + 0.135)]}>
        <boxGeometry args={[2.95, 0.024, 0.015]} />
        <meshStandardMaterial
          color="#c9a043"
          metalness={0.94}
          roughness={0.18}
        />
      </mesh>

      {/* Front Architectural Grille + Burnished Gold Frame */}
      <mesh position={[noseX, lightY - 0.12, 0]}>
        <boxGeometry args={[0.08, 0.34, 1.05]} />
        <meshStandardMaterial color="#0d1310" roughness={0.35} metalness={0.75} />
      </mesh>
      <mesh position={[noseX + 0.035, lightY - 0.12, 0]}>
        <boxGeometry args={[0.02, 0.38, 1.1]} />
        <meshStandardMaterial
          color="#b08831"
          metalness={0.92}
          roughness={0.18}
          wireframe={false}
        />
      </mesh>
      <mesh position={[noseX + 0.045, lightY - 0.12, 0]}>
        <boxGeometry args={[0.02, 0.32, 1.02]} />
        <meshStandardMaterial color="#121815" roughness={0.4} metalness={0.6} />
      </mesh>
      {/* Front Crown Emblem Crest Accent */}
      <mesh position={[noseX + 0.06, lightY - 0.09, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 0.02, 24]} />
        <meshStandardMaterial color="#c9a043" metalness={0.96} roughness={0.14} />
      </mesh>

      {/* Signature Matrix LED Headlights (Left & Right) */}
      {[-0.64, 0.64].map((zPos) => (
        <group key={zPos} position={[noseX - 0.03, lightY + 0.04, zPos]}>
          <mesh>
            <boxGeometry args={[0.14, 0.095, 0.34]} />
            <meshStandardMaterial
              color={lightsOn ? "#fffaf0" : "#d8e0dc"}
              emissive={lightsOn ? "#fff2cc" : "#000000"}
              emissiveIntensity={lightsOn ? 2.6 : 0}
              roughness={0.1}
              metalness={0.2}
            />
          </mesh>
        </group>
      ))}

      {/* Full-Width Ruby LED Rear Light Bar */}
      <mesh position={[tailX - 0.01, lightY + 0.14, 0]}>
        <boxGeometry args={[0.08, 0.075, bodyWidth - 0.12]} />
        <meshStandardMaterial
          color={lightsOn ? "#ff2a2a" : "#6b1818"}
          emissive={lightsOn ? "#e01a1a" : "#000000"}
          emissiveIntensity={lightsOn ? 2.1 : 0}
          roughness={0.12}
          metalness={0.3}
        />
      </mesh>

      {/* Sculpted Side Wing Mirrors */}
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[0.74, lightY + 0.25, side * (cabinWidth / 2 + 0.2)]}
        >
          <mesh castShadow>
            <boxGeometry args={[0.2, 0.1, 0.18]} />
            <meshPhysicalMaterial
              color={paintHex}
              metalness={0.72}
              roughness={0.18}
              clearcoat={1}
            />
          </mesh>
        </group>
      ))}

      {/* 4 Forged Multi-Spoke Alloy Wheels */}
      <WheelAssembly
        position={[frontX, wheelY, halfTrack]}
        radius={wheelRadius}
        spinRef={spinRef}
      />
      <WheelAssembly
        position={[frontX, wheelY, -halfTrack]}
        radius={wheelRadius}
        spinRef={spinRef}
      />
      <WheelAssembly
        position={[rearX, wheelY, halfTrack]}
        radius={wheelRadius}
        spinRef={spinRef}
      />
      <WheelAssembly
        position={[rearX, wheelY, -halfTrack]}
        radius={wheelRadius}
        spinRef={spinRef}
      />
    </group>
  );
}

function TurntablePedestal() {
  return (
    <group position={[0, -0.05, 0]}>
      {/* Main Porcelain White Gallery Platform */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[3.15, 3.28, 0.12, 72]} />
        <meshStandardMaterial color="#f8faf8" roughness={0.32} metalness={0.08} />
      </mesh>

      {/* Outer Prince Racing Green Inlay Ring */}
      <mesh position={[0, 0.062, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.94, 3.12, 72]} />
        <meshStandardMaterial color="#023016" roughness={0.38} metalness={0.42} />
      </mesh>

      {/* Signature Burnished Gold Precision Chamfer Ring */}
      <mesh position={[0, 0.068, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.93, 0.018, 16, 96]} />
        <meshStandardMaterial
          color="#b08831"
          metalness={0.94}
          roughness={0.18}
        />
      </mesh>

      {/* Inner Architectural Gold Micro-Ring */}
      <mesh position={[0, 0.064, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.42, 2.44, 72]} />
        <meshStandardMaterial color="#c9a043" roughness={0.3} metalness={0.85} />
      </mesh>
    </group>
  );
}

function CameraRig({
  preset,
  controlsRef,
}: {
  preset: CameraPreset;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const isAnimating = useRef(true);
  const lastPreset = useRef<CameraPreset>(preset);
  const desiredPos = useMemo(
    () => new THREE.Vector3(...CAMERA_TARGETS[preset].pos),
    [preset]
  );
  const desiredLook = useMemo(
    () => new THREE.Vector3(...CAMERA_TARGETS[preset].look),
    [preset]
  );

  useEffect(() => {
    if (lastPreset.current !== preset) {
      isAnimating.current = true;
      lastPreset.current = preset;
    }
  }, [preset]);

  useFrame((_, delta) => {
    if (!isAnimating.current) return;
    const speed = Math.min(1, delta * 3.8);
    camera.position.lerp(desiredPos, speed);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredLook, speed);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(desiredPos) < 0.04) {
      isAnimating.current = false;
    }
  });

  return null;
}

export default function ShowroomStage3D({
  paintHex,
  bodyStyle,
  cameraPreset,
  autoRotate,
  lightsOn,
  heightClass = "h-[380px] sm:h-[440px] lg:h-[500px]",
}: ShowroomStage3DProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  return (
    <div className={`relative w-full ${heightClass} select-none`}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: CAMERA_TARGETS.hero.pos, fov: 34, near: 0.1, far: 100 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          alpha: true,
        }}
      >
        {/* Studio Gallery Three-Point + Softbox Lighting */}
        <ambientLight intensity={0.75} color="#ffffff" />
        <directionalLight
          position={[6, 10, 7]}
          intensity={1.6}
          color="#fffdf8"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <directionalLight
          position={[-6, 5, -5]}
          intensity={0.75}
          color="#f4ebd4"
        />
        <spotLight
          position={[0, 8, 2]}
          angle={0.55}
          penumbra={1}
          intensity={1.2}
          color="#ffffff"
        />

        {/* Procedural Automotive Studio Softbox Reflections (Zero external CDN dependency!) */}
        <Environment resolution={256} frames={1}>
          {/* Main overhead softbox strip */}
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#ffffff"
            scale={[10, 3.2, 1]}
            position={[0, 6, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          {/* Secondary longitudinal roof reflection bar */}
          <Lightformer
            form="rect"
            intensity={1.8}
            color="#fff9ec"
            scale={[12, 1.4, 1]}
            position={[0, 4.2, 4.5]}
            rotation={[Math.PI / 3, 0, 0]}
          />
          {/* Subtle burnished gold side rim fill */}
          <Lightformer
            form="ring"
            intensity={1.4}
            color="#f5dfaa"
            scale={5}
            position={[7, 2.2, -3]}
            rotation={[0, -Math.PI / 2, 0]}
          />
          {/* Cool white key panel */}
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#eef5f0"
            scale={[8, 4, 1]}
            position={[-7, 2.5, 2]}
            rotation={[0, Math.PI / 2, 0]}
          />
        </Environment>

        {/* Sculpted Vehicle + Architectural Turntable */}
        <group position={[0, -0.35, 0]}>
          <SculptedVehicle
            paintHex={paintHex}
            bodyStyle={bodyStyle}
            lightsOn={lightsOn}
          />
          <TurntablePedestal />
          <ContactShadows
            position={[0, 0.02, 0]}
            opacity={0.42}
            scale={9}
            blur={2.1}
            far={3.5}
            color="#023016"
          />
        </group>

        <OrbitControls
          ref={controlsRef}
          enableZoom={false}
          enablePan={false}
          autoRotate={autoRotate}
          autoRotateSpeed={0.95}
          minPolarAngle={Math.PI / 4.5}
          maxPolarAngle={Math.PI / 2.18}
          dampingFactor={0.07}
          enableDamping
        />
        <CameraRig preset={cameraPreset} controlsRef={controlsRef} />
      </Canvas>
    </div>
  );
}
