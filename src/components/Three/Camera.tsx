import { useCameraStore } from "@/store/useCameraStore";
import { PerspectiveCamera } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import React, { useRef, useState } from "react";

export default function Camera() {
  const animations = useCameraStore((s) => s.animations);
  const cameraRef = useRef<any>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const positionBackZoomOut = [0, 30, -200];
  const rotationBackZoomOut = [0, Math.PI, 0];
  const positionBackZoomIn = [30, 35, -80];
  const rotationBackZoomIn = [0, Math.PI, 0];
  const positionFront = [0, 30, 400];
  const rotationFront = [0, 0, 0];

  React.useEffect(() => {
    useCameraStore.setState({
      animations: {
        front: false,
        backZoomIn: false,
        backZoomOut: true,
      },
    });
  }, []);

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
    if (cameraRef.current) {
      // Determinar posición y rotación objetivo basada en las animaciones
      let targetPosition, targetRotation;

      if (animations.front) {
        targetPosition = positionFront;
        targetRotation = rotationFront;
      } else if (animations.backZoomIn) {
        targetPosition = positionBackZoomIn;
        targetRotation = rotationBackZoomIn;
      } else {
        // backZoomOut (default)
        targetPosition = positionBackZoomOut;
        targetRotation = rotationBackZoomOut;
      }

      // Mouse parallax offset (adjust multiplier for more/less movement)
      const mouseInfluence = 0.3; // Adjust this value to control intensity
      const mouseOffsetX = -mousePosition.x * mouseInfluence;
      const mouseOffsetY = mousePosition.y * mouseInfluence;

      // Animación suave de posición
      const currentPosition = cameraRef.current.position;
      const currentRotation = cameraRef.current.rotation;
      const lerpFactor = 1 - Math.exp(-7.5 * safeDelta);
      // Interpolación de posición con mouse offset estabilizado en el tiempo
      currentPosition.x +=
        (targetPosition[0] + mouseOffsetX - currentPosition.x) * lerpFactor;
      currentPosition.y +=
        (targetPosition[1] + mouseOffsetY - currentPosition.y) * lerpFactor;
      currentPosition.z += (targetPosition[2] - currentPosition.z) * lerpFactor;

      // Interpolación de rotación estable
      currentRotation.y += (targetRotation[1] - currentRotation.y) * lerpFactor;
    }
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
