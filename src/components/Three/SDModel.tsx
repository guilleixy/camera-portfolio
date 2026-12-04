import React, { useRef } from "react";
import { useGLTF } from "@react-three/drei";
import { Group } from "three";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useSDCardModelStore } from "../../store/useSDCardModelStore";
import { SHOTS, shotPosition } from "./Camera";
import {
  clamp01,
  easeOutCubic,
  easeOutQuad,
  kickAndFall,
  type Tween,
} from "./motion";

const SD_IN_Y = 40;
/** Shallowest drop; enough on wide screens. */
const SD_OUT_Y = -80;
/** Half the card's height (scaled) plus some margin past the frame's edge. */
const SD_OUT_MARGIN = 22;

// Eject: the slot spring kicks the card out and it then falls out of frame,
// tipping a little as it goes.
const EJECT_TIME = 0.28; // for the shallowest drop; longer drops take longer
const EJECT_KICK = 0.35;
const EJECT_TILT = -0.18;

// Insert: pushed up fast, slowing as it compresses the latch spring a bit
// past its resting point, then clicks back into place.
const INSERT_PUSH_TIME = 0.16;
const INSERT_CLICK_TIME = 0.09;
const INSERT_OVERSHOOT = 4;
const INSERT_STRAIGHTEN = 0.6; // share of the push spent levelling the card

/**
 * Where the card must fall to so it leaves the zoomed-out shot entirely: on
 * tall screens that shot backs away and shows much more below the camera.
 */
function sdOutY(fov: number, aspect: number) {
  const camera = shotPosition(SHOTS.backZoomOut, fov, aspect);
  const halfHeight = Math.tan(THREE.MathUtils.degToRad(fov) / 2);
  // The card falls in the z = 0 plane
  const frameBottom = camera.y - halfHeight * Math.abs(camera.z);
  return Math.min(SD_OUT_Y, frameBottom - SD_OUT_MARGIN);
}

/** Falls take longer the further they go, as under gravity. */
const ejectTime = (from: number, to: number) =>
  EJECT_TIME * Math.sqrt(Math.abs(to - from) / (SD_IN_Y - SD_OUT_Y));

function sdY(tween: Tween, elapsed: number, ejecting: boolean) {
  if (ejecting) {
    const p = kickAndFall(
      clamp01(elapsed / ejectTime(tween.from, tween.to)),
      EJECT_KICK,
    );
    return tween.from + (tween.to - tween.from) * p;
  }
  const pushedY = tween.to + INSERT_OVERSHOOT;
  if (elapsed < INSERT_PUSH_TIME) {
    const p = easeOutCubic(elapsed / INSERT_PUSH_TIME);
    return tween.from + (pushedY - tween.from) * p;
  }
  const p = easeOutQuad(clamp01((elapsed - INSERT_PUSH_TIME) / INSERT_CLICK_TIME));
  return pushedY - INSERT_OVERSHOOT * p;
}

export default function SDModel() {
  const { nodes, materials } = useGLTF("/models/sdtest1.glb");
  const sdCardBodyRef = useRef<Group>(null);
  const animations = useSDCardModelStore((state) => state.animations);

  const tweenRef = useRef<Tween | null>(null);
  const tiltFromRef = useRef(0);
  const prevChangeSDRef = useRef(false);

  useFrame((state, delta) => {
    const sd = sdCardBodyRef.current;
    if (!sd) return;
    const safeDelta = Math.min(delta, 0.1);
    const lerpFactor = 1 - Math.exp(-12 * safeDelta);
    const now = state.clock.elapsedTime;
    const ejecting = !!animations.changeSD;
    const camera = state.camera as THREE.PerspectiveCamera;
    const targetY = ejecting
      ? sdOutY(camera.fov, state.size.width / state.size.height)
      : SD_IN_Y;

    if (ejecting !== prevChangeSDRef.current) {
      prevChangeSDRef.current = ejecting;
      tweenRef.current = { from: sd.position.y, to: targetY, start: now };
      tiltFromRef.current = sd.rotation.y;
    }

    const tween = tweenRef.current;
    if (tween) {
      const elapsed = now - tween.start;
      sd.position.y = sdY(tween, elapsed, ejecting);
      // rotation.y spins the card in the camera's back plane (see the group's
      // Euler order), so it tips sideways as it falls and levels on the way in.
      sd.rotation.y = ejecting
        ? tiltFromRef.current +
          EJECT_TILT * clamp01(elapsed / ejectTime(tween.from, tween.to)) ** 2
        : tiltFromRef.current *
          (1 - easeOutCubic(clamp01(elapsed / (INSERT_PUSH_TIME * INSERT_STRAIGHTEN))));
    } else {
      // Before the first swap: settle into the slot from the spawn position.
      sd.position.y += (targetY - sd.position.y) * lerpFactor;
    }

    // Escala unificada
    const targetScale = animations.intro ? 0.4 : 0;
    sd.scale.setScalar(sd.scale.x + (targetScale - sd.scale.x) * lerpFactor);
  });
  return (
    <group
      rotation={[Math.PI / 2, 0, Math.PI]}
      scale={0}
      position={[-38, 200, 0]}
      ref={sdCardBodyRef}
    >
      {Object.values(nodes)
        .filter((node: any) => node.type === "Mesh")
        .map((mesh: any) => {
          return (
            <mesh
              key={mesh.uuid}
              geometry={mesh.geometry}
              material={
                mesh.material ||
                materials[mesh.name] ||
                Object.values(materials)[0]
              }
              castShadow
              {...(mesh.position && { position: mesh.position })}
              {...(mesh.rotation && { rotation: mesh.rotation })}
              {...(mesh.scale && { scale: mesh.scale })}
            ></mesh>
          );
        })}
    </group>
  );
}
