import React, { useRef } from "react";
import { Group } from "three";
import { useFrame } from "@react-three/fiber";
import { useCameraModelStore } from "@/store/useCameraModelStore";
import { bounce, LID_CLOSE } from "./motion";

/**
 * Moves the camera body and the SD card together when the lid slams shut:
 * the impact makes the body jump off the table and bounce back down. It tips
 * around its bottom corner on the far side from the SD slot, and the jump is a
 * deterministic bounce. Nothing else in the SD swap moves the body.
 */

// Bottom corner of the body opposite the SD slot (world units).
const PIVOT_X = 66;
const SD_SLOT_X = -38;
const LEVER = PIVOT_X - SD_SLOT_X;
// Share of the jump that lifts the whole body; the rest tips it on the pivot.
const UNIFORM_LIFT = 0.2;

// The jump starts when the lid hits the body.
const JUMP = { delay: LID_CLOSE.duration, height: 3, duration: 0.2 };
// Longer than the jump and its rebounds take to settle.
const JUMP_LIFETIME = 1;

export default function CameraRig({ children }: { children: React.ReactNode }) {
  const ref = useRef<Group>(null);
  const closedAtRef = useRef<number | null>(null);
  const prevOpenCaseRef = useRef(false);

  useFrame((state) => {
    const rig = ref.current;
    if (!rig) return;
    const now = state.clock.elapsedTime;

    const openCase = !!useCameraModelStore.getState().animations.openCase;
    if (openCase !== prevOpenCaseRef.current) {
      prevOpenCaseRef.current = openCase;
      // Reopening mid-jump lets the jump finish rather than freeze in the air
      if (!openCase) closedAtRef.current = now;
    }
    const closedAt = closedAtRef.current;
    if (closedAt === null) return;

    const tau = now - closedAt - JUMP.delay;
    if (tau > JUMP_LIFETIME) closedAtRef.current = null;
    const lift = bounce(tau, JUMP.height, JUMP.duration);

    // Tip around the pivot so the slot side rises by the tilt share, then
    // raise everything by the uniform share.
    const angle = (-lift * (1 - UNIFORM_LIFT)) / LEVER;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    rig.rotation.z = angle;
    rig.position.x = PIVOT_X - PIVOT_X * cos;
    rig.position.y = -PIVOT_X * sin + lift * UNIFORM_LIFT;
  });

  return <group ref={ref}>{children}</group>;
}
