import { useCameraStore } from "@/store/useCameraStore";
import { PerspectiveCamera } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import React, { useRef, useState } from "react";
import * as THREE from "three";

/**
 * A camera shot: where it sits on wide (landscape) screens, plus what it is
 * framing so narrow (portrait) screens can back away until that still fits.
 */
type Shot = {
  position: [number, number, number];
  rotationY: number;
  /** Point on the model the shot is centred on when it has to back away. */
  focus: [number, number, number];
  /** World width that must stay visible. */
  fitWidth: number;
};

// The camera body is 132 units wide; its screen ~50 units wide, centred on
// (31.6, 42.6) at z -20, with the SD buttons just below it.
export const SHOTS: Record<"backZoomOut" | "backZoomIn" | "front", Shot> = {
  backZoomOut: {
    position: [0, 30, -200],
    rotationY: Math.PI,
    focus: [0, 30, -20],
    fitWidth: 150,
  },
  backZoomIn: {
    position: [30, 35, -80],
    rotationY: Math.PI,
    // Screen and the SD buttons below it, centred in the frame
    focus: [31.6, 43, -20.2],
    fitWidth: 58,
  },
  front: {
    position: [0, 30, 400],
    rotationY: 0,
    focus: [0, 30, 20],
    fitWidth: 150,
  },
};

// How much closer than the wide-screen shot it takes to fully switch to the
// framed one, so resizing across the threshold glides instead of jumping.
const BLEND_DISTANCE = 20;

const target = new THREE.Vector3();

/**
 * Wide-screen position, or backed away to fit `fitWidth` when too narrow.
 * Returns a shared vector: read it before calling again.
 */
export function shotPosition(shot: Shot, fov: number, aspect: number) {
  const [px, py, pz] = shot.position;
  const [fx, fy, fz] = shot.focus;
  // Shots look along z, towards the model from either side
  const side = Math.sign(pz - fz);
  const baseDistance = Math.abs(pz - fz);
  const halfHeight = Math.tan(THREE.MathUtils.degToRad(fov) / 2);
  const fitDistance = shot.fitWidth / (2 * halfHeight * aspect);
  if (fitDistance <= baseDistance) return target.set(px, py, pz);
  const blend = Math.min(1, (fitDistance - baseDistance) / BLEND_DISTANCE);
  return target.set(
    px + (fx - px) * blend,
    py + (fy - py) * blend,
    fz + side * fitDistance,
  );
}

export default function Camera() {
  const animations = useCameraStore((s) => s.animations);
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Mouse movement handler
  React.useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      // Normalize mouse position to -1 to 1 range
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = -(event.clientY / window.innerHeight) * 2 + 1;
      setMousePosition({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useFrame((state, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const camera = cameraRef.current;
    if (!camera) return;

    const shot = animations.front
      ? SHOTS.front
      : animations.backZoomIn
        ? SHOTS.backZoomIn
        : SHOTS.backZoomOut; // default
    const aspect = state.size.width / state.size.height;
    const targetPosition = shotPosition(shot, camera.fov, aspect);

    // Mouse parallax offset (adjust multiplier for more/less movement)
    const mouseInfluence = 0.3; // Adjust this value to control intensity
    const mouseOffsetX = -mousePosition.x * mouseInfluence;
    const mouseOffsetY = mousePosition.y * mouseInfluence;

    // Animación suave de posición
    const currentPosition = camera.position;
    const currentRotation = camera.rotation;
    const lerpFactor = 1 - Math.exp(-7.5 * safeDelta);
    // Interpolación de posición con mouse offset estabilizado en el tiempo
    currentPosition.x +=
      (targetPosition.x + mouseOffsetX - currentPosition.x) * lerpFactor;
    currentPosition.y +=
      (targetPosition.y + mouseOffsetY - currentPosition.y) * lerpFactor;
    currentPosition.z += (targetPosition.z - currentPosition.z) * lerpFactor;

    // Interpolación de rotación estable
    currentRotation.y += (shot.rotationY - currentRotation.y) * lerpFactor;
  });

  return (
    <PerspectiveCamera
      position={[30, 35, -80]}
      rotation={[0, Math.PI, 0]}
      makeDefault
      ref={cameraRef}
    />
  );
}
