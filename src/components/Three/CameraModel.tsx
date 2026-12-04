"use client";
import React, { useRef, useState } from "react";
import { Html, MeshTransmissionMaterial, useGLTF } from "@react-three/drei";
import { Group, Mesh } from "three";
import * as THREE from "three";
import { useCameraModelStore } from "@/store/useCameraModelStore";
import { useFrame } from "@react-three/fiber";
import {
  ScreenContent,
  useScreenResolution,
  type CardsTranslator,
} from "./ScreenContent/ScreenContent";
import screenStyles from "./ScreenContent/ScreenContent.module.css";
import { CARDS } from "@/content/cards";
import { useSDCardModelStore } from "@/store/useSDCardModelStore";
import { useCameraStore } from "@/store/useCameraStore";
import { useCardStore } from "@/store/useCardStore";
import {
  bounce,
  LID_CLOSE,
  LID_OPEN,
  lidCloseProgress,
  springTo,
  type Tween,
} from "./motion";
/** Horizontal CSS px a swipe on the screen must cover to change slide. */
const SWIPE_MIN_DISTANCE = 30;

const CameraModel: React.FC<{
  t: CardsTranslator;
}> = ({ t }) => {
  const { nodes, materials } = useGLTF("/models/canontestcajita12.glb");

  const cameraToggle = useCameraStore((s) => s.toggle);
  const sdCardToggle = useSDCardModelStore((s) => s.toggle);
  const cameraModelToggle = useCameraModelStore((s) => s.toggle);

  const cameraRef = useRef<Group>(null);
  const cameraPivotRef = useRef<Group>(null);
  const lensVorhang_1Ref = useRef<Mesh>(null);
  const lensVorhang_2Ref = useRef<Mesh>(null);
  const lens3_1Ref = useRef<Mesh>(null);
  const lens3_2Ref = useRef<Mesh>(null);
  const lens2_1Ref = useRef<Mesh>(null);
  const lens2_2Ref = useRef<Mesh>(null);
  const lensFensterRef = useRef<Mesh>(null);
  const lensGlassRef = useRef<Mesh>(null);
  const tapaRef = useRef<Mesh>(null);
  const lensInnenHuleRef = useRef<Mesh>(null);
  const buttonLeftRef = useRef<Mesh>(null);
  const screenRef = useRef<Mesh>(null);

  const { card, setCard } = useCardStore();
  const screenResolution = useScreenResolution();
  const [slide, setSlide] = useState(0);

  const clickSoundRef = useRef<HTMLAudioElement>(null);
  const openCameraSoundRef = useRef<HTMLAudioElement>(null);
  const closeCameraSoundRef = useRef<HTMLAudioElement>(null);
  const sdCardOutSoundRef = useRef<HTMLAudioElement>(null);
  const sdCardInSoundRef = useRef<HTMLAudioElement>(null);

  React.useEffect(() => {
    clickSoundRef.current = new Audio("/sounds/button_click.mp3");
    openCameraSoundRef.current = new Audio("/sounds/open_camera.mp3");
    closeCameraSoundRef.current = new Audio("/sounds/close_camera.mp3");
    sdCardOutSoundRef.current = new Audio("/sounds/out_sd.mp3");
    sdCardInSoundRef.current = new Audio("/sounds/in_sd.mp3");
    clickSoundRef.current.volume = 0.3;
    if (openCameraSoundRef.current) openCameraSoundRef.current.volume = 0.2;
    if (closeCameraSoundRef.current) closeCameraSoundRef.current.volume = 0.2;
    if (sdCardOutSoundRef.current) sdCardOutSoundRef.current.volume = 0.2;
    if (sdCardInSoundRef.current) sdCardInSoundRef.current.volume = 0.2;
  }, []);
  const playSound = (soundRef: React.RefObject<HTMLAudioElement | null>) => {
    if (soundRef.current) {
      soundRef.current.currentTime = 0;
      soundRef.current.play().catch((err) => console.log("Audio error:", err));
    }
  };
  const playClickSound = () => playSound(clickSoundRef);
  // Pending SD-swap timers, cleared on unmount so a half-finished sequence
  // can't flip animation flags after the scene is gone (e.g. locale switch).
  const timeoutsRef = useRef<number[]>([]);
  React.useEffect(
    () => () => {
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutsRef.current = [];
    },
    [],
  );
  const schedule = (fn: () => void, ms: number) => {
    timeoutsRef.current.push(window.setTimeout(fn, ms));
  };

  const changeSDWithSounds = (newCard: number) => {
    setCard(5);
    cameraToggle("backZoomIn");
    cameraModelToggle("openCase");

    playSound(openCameraSoundRef);

    schedule(() => {
      sdCardToggle("changeSD");
      playSound(sdCardOutSoundRef);
    }, 100);

    schedule(() => {
      sdCardToggle("changeSD");
      playSound(sdCardInSoundRef);
    }, 600);

    schedule(() => {
      cameraModelToggle("openCase");
      playSound(closeCameraSoundRef);
    }, 700);

    schedule(() => {
      cameraToggle("backZoomIn");
    }, 900);

    schedule(() => {
      setCard(newCard);
      setSlide(0);
    }, 1200);
  };

  const selectCard = (event: any, nextCard: number) => {
    event.stopPropagation();
    playClickSound();
    changeSDWithSounds(nextCard);
  };

  const goToSlide = (direction: "next" | "previous") => {
    const nextSlide = direction === "next" ? slide + 1 : slide - 1;

    const slidesCount = CARDS[card]?.slides.length ?? 0;
    if (nextSlide < 0 || nextSlide >= slidesCount) return;

    playClickSound();
    setSlide(nextSlide);
  };

  const navigateSlide = (event: any, direction: "next" | "previous") => {
    event.stopPropagation();
    goToSlide(direction);
  };

  // Swiping across the screen changes slide: on phones the arrow buttons are
  // out of frame, so this is how slides are navigated there.
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const handleScreenTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0];
    swipeStartRef.current = { x: touch.clientX, y: touch.clientY };
  };
  const handleScreenTouchEnd = (event: React.TouchEvent) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < SWIPE_MIN_DISTANCE || Math.abs(dx) < Math.abs(dy)) return;
    goToSlide(dx < 0 ? "next" : "previous");
  };

  const handleButton1Click = (event: any) => selectCard(event, 1);
  const handleButton2Click = (event: any) => selectCard(event, 2);
  const handleButton3Click = (event: any) => selectCard(event, 3);
  const handleButton4Click = (event: any) => selectCard(event, 4);
  const handleButtonUpClick = (event: any) => navigateSlide(event, "next");
  const handleLeftButtonClick = (event: any) =>
    navigateSlide(event, "previous");
  const handleButtonRightClick = (event: any) =>
    navigateSlide(event, "next");
  const handleButtonDownClick = (event: any) =>
    navigateSlide(event, "previous");

  const animations = useCameraModelStore((s) => s.animations);

  const lens2RetraidoZ = 0;
  const lens2ExtendidoZ = -30;

  const lens3RetraidoZ = 0;
  const lens3ExtendidoZ = -60;

  const lensInnenHuleRetraidoZ = 0;
  const lensInnenHuleExtendidoZ = -60;
  const lensFensterRetraidoZ = -1;
  const lensFensterExtendidoZ = -61;

  const lensGlassRetraidoZ = 0;
  const lensGlassExtendidoZ = -60;

  const lensVorhangRetraidoZ = -40;
  const lensVorhangExtendidoZ = -60;

  const lensVorhangAbierto = 1;
  const lensVorhangCerrado = 0;

  const tapaAbiertaRotX = Math.PI / 2;
  const tapaCerradaRotX = 0;

  const tapaTweenRef = useRef<Tween | null>(null);
  const prevOpenCaseRef = useRef(false);

  useFrame((state, delta) => {
    // Clamp delta to avoid jumps after lag spikes (e.g. switching tabs)
    const safeDelta = Math.min(delta, 0.1);
    const now = state.clock.elapsedTime;

    if (tapaRef.current) {
      const tapa = tapaRef.current;
      const openCase = !!animations.openCase;
      if (openCase !== prevOpenCaseRef.current) {
        prevOpenCaseRef.current = openCase;
        tapaTweenRef.current = {
          from: tapa.rotation.z,
          to: openCase ? tapaAbiertaRotX : tapaCerradaRotX,
          start: now,
        };
      }
      const tween = tapaTweenRef.current;
      if (tween) {
        const elapsed = now - tween.start;
        const range = tween.to - tween.from;
        if (openCase) {
          tapa.rotation.z =
            tween.from +
            range * springTo(elapsed, LID_OPEN.frequency, LID_OPEN.damping);
        } else if (elapsed < LID_CLOSE.duration) {
          tapa.rotation.z =
            tween.from + range * lidCloseProgress(elapsed / LID_CLOSE.duration);
        } else {
          // Rebound off the body, never through it
          tapa.rotation.z =
            tween.to -
            Math.sign(range) *
              bounce(
                elapsed - LID_CLOSE.duration,
                LID_CLOSE.bounce,
                LID_CLOSE.bounceTime,
                LID_CLOSE.restitution,
              );
        }
      }
    }

    if (cameraRef.current && animations.introRotation) {
      const curRotY = cameraRef.current.rotation.y;
      const targetRotY = 0;
      cameraRef.current.rotation.y = THREE.MathUtils.lerp(
        curRotY,
        targetRotY,
        1 - Math.exp(-12 * safeDelta),
      );
    }

    const targetZlens2 = animations.extendLens
      ? lens2RetraidoZ
      : lens2ExtendidoZ;
    const targetZlens3 = animations.extendLens
      ? lens3RetraidoZ
      : lens3ExtendidoZ;
    const targetZlensInnenHule = animations.extendLens
      ? lensInnenHuleRetraidoZ
      : lensInnenHuleExtendidoZ;
    const targetZlensFenster = animations.extendLens
      ? lensFensterRetraidoZ
      : lensFensterExtendidoZ;
    const targetZlensGlass = animations.extendLens
      ? lensGlassRetraidoZ
      : lensGlassExtendidoZ;
    const targetZlensVorhang_1 = animations.extendLens
      ? lensVorhangRetraidoZ
      : lensVorhangExtendidoZ;
    const targetZlensVorhang_2 = animations.extendLens
      ? lensVorhangRetraidoZ
      : lensVorhangExtendidoZ;

    if (
      lens2_2Ref.current &&
      lens2_1Ref.current &&
      lens3_1Ref.current &&
      lens3_2Ref.current &&
      lensInnenHuleRef.current &&
      lensFensterRef.current &&
      lensGlassRef.current &&
      lensVorhang_1Ref.current &&
      lensVorhang_2Ref.current
    ) {
      const lerpFactor = 1 - Math.exp(-7.5 * safeDelta);

      lensInnenHuleRef.current.position.z = THREE.MathUtils.lerp(
        lensInnenHuleRef.current.position.z,
        targetZlensInnenHule,
        lerpFactor,
      );
      lens3_1Ref.current.position.z = THREE.MathUtils.lerp(
        lens3_1Ref.current.position.z,
        targetZlens3,
        lerpFactor,
      );
      lens3_2Ref.current.position.z = THREE.MathUtils.lerp(
        lens3_2Ref.current.position.z,
        targetZlens3,
        lerpFactor,
      );
      lens2_1Ref.current.position.z = THREE.MathUtils.lerp(
        lens2_1Ref.current.position.z,
        targetZlens2,
        lerpFactor,
      );
      lens2_2Ref.current.position.z = THREE.MathUtils.lerp(
        lens2_2Ref.current.position.z,
        targetZlens2,
        lerpFactor,
      );
      lensFensterRef.current.position.z = THREE.MathUtils.lerp(
        lensFensterRef.current.position.z,
        targetZlensFenster,
        lerpFactor,
      );
      lensGlassRef.current.position.z = THREE.MathUtils.lerp(
        lensGlassRef.current.position.z,
        targetZlensGlass,
        lerpFactor,
      );
      lensVorhang_1Ref.current.position.z = THREE.MathUtils.lerp(
        lensVorhang_1Ref.current.position.z,
        targetZlensVorhang_1,
        lerpFactor,
      );
      lensVorhang_2Ref.current.position.z = THREE.MathUtils.lerp(
        lensVorhang_2Ref.current.position.z,
        targetZlensVorhang_2,
        lerpFactor,
      );
    }
  });

  const getRefForMesh = (meshName: string) => {
    switch (meshName) {
      case "Lens_Vorhang_1":
        return lensVorhang_1Ref;
      case "Lens_Vorhang_2":
        return lensVorhang_2Ref;
      case "Lens_3_1":
        return lens3_1Ref;
      case "Lens_3_2":
        return lens3_2Ref;
      case "Lens_2_1":
        return lens2_1Ref;
      case "Lens_2_2":
        return lens2_2Ref;
      case "Lens_Fenster":
        return lensFensterRef;
      case "Lens_Glass":
        return lensGlassRef;
      case "Tapa":
        return tapaRef;
      case "Lens_Innen_Hüle":
        return lensInnenHuleRef;
      case "Korpus008":
        return buttonLeftRef;
      case "Korpus_7":
        return screenRef;
      default:
        return undefined;
    }
  };

  const getClickHandler = (meshName: string) => {
    switch (meshName) {
      case "Korpus001":
        return handleLeftButtonClick;
      case "Korpus002":
        return handleButtonDownClick;
      case "Korpus003":
        return handleButtonRightClick;
      case "Korpus004":
        return handleButtonUpClick;
      case "Korpus005":
        return handleButton4Click;
      case "Korpus006":
        return handleButton3Click;
      case "Korpus007":
        return handleButton2Click;
      case "Korpus008":
        return handleButton1Click;
      default:
        return null;
    }
  };

  return (
    <group
      ref={cameraPivotRef}
      position={[100, 0, 0]}
    >
      <group
        rotation={[0, Math.PI, 0]}
        scale={0.5}
        ref={cameraRef}
        position={[-100, 0, 0]} // Offsets the pivot group
      >
        {Object.values(nodes)
          .filter((node: any) => node.type === "Mesh")
          .map((mesh: any) => {
            const meshName = mesh.name;
            const ref = getRefForMesh(meshName);
            const clickHandler = getClickHandler(meshName);
            // The screen mesh hosts the HTML slide content
            if (meshName === "Korpus_7") {
              return (
                <group key={mesh.uuid}>
                  <mesh
                    ref={ref}
                    geometry={mesh.geometry}
                    material={
                      mesh.material ||
                      materials[mesh.name] ||
                      Object.values(materials)[0]
                    }
                    castShadow
                    position={mesh.position}
                    rotation={mesh.rotation}
                    scale={mesh.scale}
                    visible={true}
                  />
                  <Html
                    position={[
                      63,
                      85,
                      -42,
                    ]}
                    rotation={[0, Math.PI, 0]}
                    scale={20 / screenResolution}
                    transform
                    occlude={true}
                    distanceFactor={0}
                    zIndexRange={[100, 0]}
                  >
                    <div
                      className={screenStyles.touchArea}
                      onTouchStart={handleScreenTouchStart}
                      onTouchEnd={handleScreenTouchEnd}
                    >
                      <ScreenContent
                        slide={slide}
                        card={card}
                        t={t}
                        resolution={screenResolution}
                      />
                    </div>
                  </Html>
                </group>
              );
            }
            if (clickHandler) {
              return (
                <mesh
                  key={mesh.uuid}
                  ref={ref}
                  geometry={mesh.geometry}
                  material={
                    mesh.material ||
                    materials[mesh.name] ||
                    Object.values(materials)[0]
                  }
                  castShadow
                  position={mesh.position}
                  rotation={mesh.rotation}
                  scale={mesh.scale}
                  onClick={clickHandler}
                  onPointerEnter={() => {
                    document.body.style.cursor = "pointer";
                  }}
                  onPointerLeave={() => {
                    document.body.style.cursor = "default";
                  }}
                />
              );
            }
            return (
              <mesh
                key={mesh.uuid}
                ref={ref}
                geometry={mesh.geometry}
                material={
                  mesh.material ||
                  materials[mesh.name] ||
                  Object.values(materials)[0]
                }
                castShadow
                position={mesh.position}
                rotation={mesh.rotation}
                scale={mesh.scale}
              />
            );
          })}
      </group>
    </group>
  );
};

useGLTF.preload("/models/canontestcajita12.glb");
export default CameraModel;
