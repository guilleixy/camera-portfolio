"use client";
import { Environment, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import React, { forwardRef, Suspense } from "react";
import CameraModel from "./CameraModel";
import styles from "./Scene.module.css";
import SDModel from "./SDModel";
import Camera from "./Camera";
import { useTranslations } from "next-intl";

import {
  ChromaticAberration,
  EffectComposer,
  Noise,
  Pixelation,
} from "@react-three/postprocessing";

const Scene = forwardRef<HTMLDivElement, {}>((props, ref) => {
  const t = useTranslations("Cards");
  return (
    <div className={styles.canvas} ref={ref}>
      <Canvas gl={{ alpha: true }}>
        <Suspense fallback={null}>
          <Camera />
          <Environment
            files="/models/potsdamer_platz_1k.hdr"
            backgroundIntensity={0}
            environmentIntensity={0.7}
          />
          <CameraModel t={t} />
          <SDModel />
        </Suspense>
      </Canvas>
    </div>
  );
});

export default Scene;
