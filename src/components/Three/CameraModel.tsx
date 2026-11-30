"use client";
import React, { useRef, useState } from "react";
import { Html, MeshTransmissionMaterial, useGLTF } from "@react-three/drei";
import { Group, Mesh } from "three";
import * as THREE from "three";
import { useCameraModelStore } from "@/store/useCameraModelStore";
import { useFrame } from "@react-three/fiber";
import { ScreenContent } from "./ScreenContent/ScreenContent";
import { useSDCardModelStore } from "@/store/useSDCardModelStore";
import { useCameraStore } from "@/store/useCameraStore";
import { useCardStore } from "@/store/useCardStore";
import posthog from "posthog-js";
export const slidesLengths: Array<number> = [2, 7, 12, 8, 10];
const CameraModel: React.FC<{
  translations: any;
}> = ({ translations }) => {
  const { nodes, materials } = useGLTF("/models/canontestcajita12.glb");

  const cameraToggle = useCameraStore((s) => s.toggle);
  const sdCardToggle = useSDCardModelStore((s) => s.toggle);
  const cameraModelToggle = useCameraModelStore((s) => s.toggle);

  const cameraRef = useRef<Group>(null);
  const cameraPivotRef = useRef<Group>(null); // Grupo para controlar el pivot de toda la cámara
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
  const changeSDWithSounds = (newCard: number) => {
    setCard(5);
    cameraToggle("backZoomIn");
    cameraModelToggle("openCase");

    // Sonido abrir cámara
    playSound(openCameraSoundRef);

    setTimeout(() => {
      // SD Card OUT
      sdCardToggle("changeSD");
      playSound(sdCardOutSoundRef);
    }, 100);

    setTimeout(() => {
      // SD Card IN
      sdCardToggle("changeSD");
      playSound(sdCardInSoundRef);
    }, 600);

    setTimeout(() => {
      // Cerrar cámara
      cameraModelToggle("openCase");
      playSound(closeCameraSoundRef);
    }, 700);

    setTimeout(() => {
      cameraToggle("backZoomIn");
    }, 900);

    setTimeout(() => {
      setCard(newCard);
      setSlide(0);
    }, 1200);
  };

  const selectCard = (event: any, nextCard: number) => {
    event.stopPropagation();
    playClickSound();
    posthog.capture("portfolio_card_selected", { card_index: nextCard });
    changeSDWithSounds(nextCard);
  };

  const navigateSlide = (event: any, direction: "next" | "previous") => {
    event.stopPropagation();
    const nextSlide = direction === "next" ? slide + 1 : slide - 1;

    if (nextSlide < 0 || nextSlide >= slidesLengths[card]) return;

    playClickSound();
    posthog.capture("portfolio_slide_navigated", {
      card_index: card,
      direction,
      from_slide: slide,
      to_slide: nextSlide,
    });
    setSlide(nextSlide);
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

  useFrame((state, delta) => {
    // Evitar picos extraños de lag (ej. cambiar de pestaña)
    const safeDelta = Math.min(delta, 0.1);

    const targetRotXTapa = animations.openCase
      ? tapaAbiertaRotX
      : tapaCerradaRotX;

    if (tapaRef.current) {
      const curRotXTapa = tapaRef.current.rotation.z;
      const isClosing = !animations.openCase && curRotXTapa > tapaCerradaRotX;

      if (isClosing) {
        // Interpolación lineal (LERP) independiente de FPS
        // Antes era * 0.48 fijo. Con base a 60fps aproximados:
        tapaRef.current.rotation.z = THREE.MathUtils.lerp(
          curRotXTapa,
          targetRotXTapa,
          1 - Math.exp(-25 * safeDelta),
        );
      } else {
        const diff = targetRotXTapa - curRotXTapa;

        // Spring independiente de FPS
        const springForce = diff * 800; // Ajustado para escala por segundo
        const damping = 13; // Coeficiente de amortiguación por segundo

        if (!tapaRef.current.userData.velocity) {
          tapaRef.current.userData.velocity = 0;
        }

        // Euler integration basada en delta
        tapaRef.current.userData.velocity +=
          (springForce - damping * tapaRef.current.userData.velocity) *
          safeDelta;
        tapaRef.current.rotation.z +=
          tapaRef.current.userData.velocity * safeDelta;
      }
    }

    if (cameraRef.current && animations.introRotation) {
      const curRotY = cameraRef.current.rotation.y;
      const targetRotY = 0;
      // LERP independiente de FPS (antiguo * 0.2)
      cameraRef.current.rotation.y = THREE.MathUtils.lerp(
        curRotY,
        targetRotY,
        1 - Math.exp(-12 * safeDelta),
      );
    }

    // --- Objetivos Z de las lentes ---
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
      // Factor de lerp unificado para todas las piezas basadas en el antiguo (* 0.12)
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
    // Grupo pivot - controla el punto de rotación de toda la cámara
    <group
      ref={cameraPivotRef}
      position={[100, 0, 0]} // Posición del pivot (ajusta según desde dónde quieres que rote)
    >
      {/* Grupo de la cámara - offset para compensar la posición del pivot */}
      <group
        rotation={[0, Math.PI, 0]}
        scale={0.5}
        ref={cameraRef}
        position={[-100, 0, 0]} // Offset para compensar la posición del pivot
      >
        {Object.values(nodes)
          .filter((node: any) => node.type === "Mesh")
          .map((mesh: any) => {
            const meshName = mesh.name;
            const ref = getRefForMesh(meshName);
            const clickHandler = getClickHandler(meshName);
            // console.log(meshName);
            // Caso especial para la pantalla
            if (meshName === "Korpus_7") {
              return (
                <group key={mesh.uuid}>
                  {/* Mesh original de la pantalla (opcional, puedes hacerla invisible) */}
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
                  {/* HTML Content en la posición de la pantalla */}
                  <Html
                    position={[
                      63,
                      85,
                      -42, // Más adelante para que sea visible
                    ]}
                    rotation={[0, Math.PI, 0]}
                    scale={[20, 20, 20]} // Escala más grande
                    transform
                    occlude={true} // Desactivar oclusión temporalmente
                    distanceFactor={0} // Menor factor de distancia
                    //zIndexRange={[100, 0]} // Asegurar que esté al frente
                    zIndexRange={[100, 0]}
                  >
                    <ScreenContent
                      slide={slide}
                      card={card}
                      translations={translations}
                    />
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
