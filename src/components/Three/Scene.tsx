"use client";
import { Environment } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import React, { Suspense, useEffect } from "react";
import CameraModel from "./CameraModel";
import styles from "./Scene.module.css";
import SDModel from "./SDModel";
import CameraRig from "./CameraRig";
import Camera from "./Camera";
import { useTranslations } from "next-intl";

/**
 * Mounted inside the same Suspense boundary as the models, so it only runs
 * once every asset has loaded. It then compiles the shaders and draws one
 * frame (which uploads the textures to the GPU) before reporting ready, so
 * none of that work is left for when the scene first appears.
 */
function ReadySignal({ onReady }: { onReady?: () => void }) {
  const { gl, scene, camera, invalidate } = useThree();

  useEffect(() => {
    let cancelled = false;
    gl.compileAsync(scene, camera)
      .catch(() => {})
      .then(() => {
        if (cancelled) return;
        invalidate();
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (!cancelled) onReady?.();
          }),
        );
      });
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, invalidate, onReady]);

  return null;
}

export default function Scene({
  visible,
  onReady,
}: {
  visible: boolean;
  onReady?: () => void;
}) {
  const t = useTranslations("Cards");
  return (
    <div className={styles.canvas} style={visible ? { top: 0 } : undefined}>
      {/* While hidden, only render on demand so the GPU stays free for the
          camera roll; switch to a continuous loop once it's on screen. */}
      <Canvas gl={{ alpha: true }} frameloop={visible ? "always" : "demand"}>
        <Suspense fallback={null}>
          <Camera />
          <Environment
            files="/models/potsdamer_platz_512.hdr"
            backgroundIntensity={0}
            environmentIntensity={0.7}
          />
          <CameraRig>
            <CameraModel t={t} />
            <SDModel />
          </CameraRig>
          <ReadySignal onReady={onReady} />
        </Suspense>
      </Canvas>
    </div>
  );
}
