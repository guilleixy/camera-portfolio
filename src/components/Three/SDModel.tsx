import React, { use, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import { Group, Mesh } from "three";
import { useFrame } from "@react-three/fiber";
import { useSDCardModelStore } from "../../store/useSDCardModelStore";

export default function SDModel() {
  const { nodes, materials } = useGLTF("/models/sdtest1.glb");
  const sdCardBodyRef = useRef<Group>(null);
  const animations = useSDCardModelStore((state) => state.animations);
  const sdCardInY = 40;
  const sdCardOutY = -80;
  useFrame((state, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const targetY = animations.changeSD ? sdCardOutY : sdCardInY;
    const targetScale = animations.intro ? 0.4 : 0;
    if (sdCardBodyRef.current) {
      const lerpFactor = 1 - Math.exp(-12 * safeDelta);

      // Posición
      sdCardBodyRef.current.position.y +=
        (targetY - sdCardBodyRef.current.position.y) * lerpFactor;

      // Escala unificada
      sdCardBodyRef.current.scale.x +=
        (targetScale - sdCardBodyRef.current.scale.x) * lerpFactor;
      sdCardBodyRef.current.scale.y +=
        (targetScale - sdCardBodyRef.current.scale.y) * lerpFactor;
      sdCardBodyRef.current.scale.z +=
        (targetScale - sdCardBodyRef.current.scale.z) * lerpFactor;
    }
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
