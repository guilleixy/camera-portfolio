"use client";
import { Environment } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import React, { Suspense } from "react";
import CameraModel from "./CameraModel";
import styles from "./Scene.module.css";
import SDModel from "./SDModel";
import Camera from "./Camera";
import { useTranslations } from "next-intl";

export default function Scene({ visible }: { visible: boolean }) {
  const t = useTranslations("Cards");
  return (
    <div className={styles.canvas} style={visible ? { top: 0 } : undefined}>
      <Canvas gl={{ alpha: true }}>
        <Suspense fallback={null}>
          <Camera />
          <Environment
            files="/models/potsdamer_platz_512.hdr"
            backgroundIntensity={0}
            environmentIntensity={0.7}
          />
          <CameraModel t={t} />
          <SDModel />
        </Suspense>
      </Canvas>
    </div>
  );
}
