"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { makePageTexture, makeSpineTexture } from "../spineTexture";
import { shelfOf, type BookSpec } from "./layout";

function decompose(m: THREE.Matrix4): { pos: THREE.Vector3; quat: THREE.Quaternion } {
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  m.decompose(pos, quat, new THREE.Vector3());
  return { pos, quat };
}

const ease = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));

function useTexture(make: () => THREE.CanvasTexture, deps: unknown[]): THREE.CanvasTexture {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tex = useMemo(make, deps);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

/** The hovered book: slides out of the shelf with a slight tilt, glows, and shows its title on the spine. */
export function HoverBook({ book, onOut, onPick }: { book: BookSpec; onOut: () => void; onPick: () => void }) {
  const inner = useRef<THREE.Group>(null);
  const { pos, quat } = useMemo(() => decompose(book.matrix), [book]);
  const spine = useTexture(() => makeSpineTexture(book.note.title, book.color, book.isUnderrated ? "#68EF3F" : undefined), [book.note.title, book.color]);
  const { x: w, y: h, z: d } = book.size;

  useFrame((_, dt) => {
    const g = inner.current;
    if (!g) return;
    const k = Math.min(1, dt * 9);
    g.position.z += (0.2 - g.position.z) * k;
    g.rotation.x += (-0.07 - g.rotation.x) * k;
    g.rotation.z += (0.05 - g.rotation.z) * k;
  });

  return (
    <group position={pos} quaternion={quat}>
      <group ref={inner} onPointerOut={onOut} onClick={(e) => {
          e.stopPropagation();
          onPick();
        }}>
        <mesh>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial color={book.color} emissive="#68EF3F" emissiveIntensity={0.22} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, d / 2 + 0.002]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={spine} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

const FLY_S = 0.75;
const OPEN_S = 0.5;
const OPEN_ANGLE = -2.5;

/** The picked book flies from its shelf to the reader, turns its cover toward them and swings it open on the hinge. */
export function OpenBook({ book, onOpened }: { book: BookSpec; onOpened: () => void }) {
  const group = useRef<THREE.Group>(null);
  const cover = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  const isDone = useRef(false);
  const { camera } = useThree();
  const from = useMemo(() => decompose(book.matrix), [book]);
  const page = useTexture(() => makePageTexture(book.note.title, shelfOf(book.note)), [book.note.title, book.note.tags]);
  const scale = 1.2;
  const { x: w, y: h, z: d } = book.size;

  useFrame(({ clock }) => {
    const g = group.current;
    const c = cover.current;
    if (!g || !c) return;
    started.current ??= clock.elapsedTime;
    const t = clock.elapsedTime - started.current;
    const fly = ease(clamp01(t / FLY_S));
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const left = new THREE.Vector3(-1, 0, 0).applyQuaternion(camera.quaternion);
    const to = camera.position.clone().add(forward.multiplyScalar(1.6)).add(left.multiplyScalar(0.5));
    const toQuat = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2));
    g.position.lerpVectors(from.pos, to, fly);
    g.position.y += Math.sin(clock.elapsedTime * 1.4) * 0.012 * fly;
    g.quaternion.slerpQuaternions(from.quat, toQuat, fly);
    g.scale.setScalar(1 + (scale - 1) * fly);
    c.rotation.y = OPEN_ANGLE * ease(clamp01((t - FLY_S) / OPEN_S));
    if (!isDone.current && t > FLY_S + OPEN_S) {
      isDone.current = true;
      onOpened();
    }
  });

  return (
    <group ref={group} position={from.pos} quaternion={from.quat}>
      <mesh>
        <boxGeometry args={[w * 0.82, h * 0.96, d * 0.96]} />
        <meshStandardMaterial color="#F2F5EB" roughness={0.9} />
      </mesh>
      <mesh position={[w * 0.41 + 0.001, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[d * 0.94, h * 0.94]} />
        <meshBasicMaterial map={page} toneMapped={false} />
      </mesh>
      {/* cover hinged on the spine edge (+z), so it swings open like a real binding */}
      <group ref={cover} position={[w / 2, 0, d / 2]}>
        <mesh position={[0.006, 0, -d / 2]}>
          <boxGeometry args={[0.012, h, d]} />
          <meshStandardMaterial color={book.color} emissive="#68EF3F" emissiveIntensity={0.12} roughness={0.55} />
        </mesh>
      </group>
      <mesh position={[0, 0, d / 2 - 0.006]}>
        <boxGeometry args={[w, h, 0.012]} />
        <meshStandardMaterial color={book.color} roughness={0.55} />
      </mesh>
      <mesh position={[-w / 2 - 0.006, 0, 0]}>
        <boxGeometry args={[0.012, h, d]} />
        <meshStandardMaterial color={book.color} roughness={0.55} />
      </mesh>
    </group>
  );
}
