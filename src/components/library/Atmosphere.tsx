"use client";

import { useMemo } from "react";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { ROOM_R, type CaseSpec } from "./layout";

/** Soft vertical gradient so a light shaft fades out toward the floor. */
function shaftTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, "rgba(231,249,221,0.55)");
    g.addColorStop(1, "rgba(231,249,221,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 4, 128);
  }
  return new THREE.CanvasTexture(c);
}

/** Lights, floor, angled light shafts from high windows, and dust motes drifting through the shaft in front of you. */
export default function Atmosphere({ focusCase, isReduced }: { focusCase: CaseSpec | undefined; isReduced: boolean }) {
  const tex = useMemo(shaftTexture, []);
  const shaftAt = focusCase ? focusCase.front.clone().lerp(focusCase.eye, 0.45) : new THREE.Vector3(0, 1.5, -ROOM_R / 2);

  return (
    <>
      {/* exactly the app stage (--forest) so the room dissolves into the page */}
      <color attach="background" args={["#122314"]} />
      <fog attach="fog" args={["#122314", 5, 14]} />
      <hemisphereLight args={["#E7F9DD", "#1B2F1E", 1.1]} />
      <ambientLight intensity={0.35} color="#E7F9DD" />
      <directionalLight position={[0, 6, 2]} intensity={0.9} color="#F2F5EB" />
      <pointLight position={[0, 2.6, 0]} intensity={9} distance={12} color="#F2F5EB" />
      {focusCase && <pointLight position={focusCase.eye.clone().setY(2.6)} intensity={14} distance={8} decay={1.4} color="#F2F5EB" />}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} raycast={() => null}>
        <circleGeometry args={[ROOM_R + 2, 48]} />
        <meshStandardMaterial color="#132416" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} raycast={() => null}>
        <ringGeometry args={[2.2, 2.26, 64]} />
        <meshBasicMaterial color="#26A200" transparent opacity={0.35} />
      </mesh>
      <mesh position={shaftAt.clone().setY(2.3)} rotation={[0, focusCase ? -focusCase.angle : 0, 0.32]} raycast={() => null}>
        <planeGeometry args={[1.1, 5]} />
        <meshBasicMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      {!isReduced && <Sparkles count={70} scale={[2.6, 3, 2.6]} position={shaftAt.clone().setY(1.6)} size={2.2} speed={0.18} opacity={0.55} color="#E7F9DD" />}
    </>
  );
}
