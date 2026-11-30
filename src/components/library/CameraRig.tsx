"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { CaseSpec } from "./layout";

/**
 * Glides the camera to stand in front of the focused bookcase; a small pointer parallax keeps the room alive.
 * Reduced motion: jumps instead of gliding and drops the parallax.
 */
export default function CameraRig({ focusCase, isReduced }: { focusCase: CaseSpec | undefined; isReduced: boolean }) {
  const { camera, pointer } = useThree();
  const look = useRef(new THREE.Vector3(0, 1.5, -5));

  useFrame((_, dt) => {
    if (!focusCase) return;
    const k = isReduced ? 1 : Math.min(1, dt * 2.6);
    const side = new THREE.Vector3(Math.cos(focusCase.angle), 0, Math.sin(focusCase.angle));
    const eye = focusCase.eye.clone();
    if (!isReduced) eye.addScaledVector(side, pointer.x * 0.35).add(new THREE.Vector3(0, pointer.y * 0.18, 0));
    camera.position.lerp(eye, k);
    look.current.lerp(focusCase.front, k);
    camera.lookAt(look.current);
  });

  return null;
}
