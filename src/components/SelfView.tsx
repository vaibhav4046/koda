"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import Icon from "./Icon";
import styles from "./Call.module.css";

interface SelfViewProps {
  isEnabled: boolean;
}

interface Point {
  x: number;
  y: number;
}

const EDGE = 16;
/** Bottom corners stay above the control dock. */
const DOCK_CLEARANCE = 132;

/** Draggable, mirrored webcam picture-in-picture that snaps to the nearest corner, with a camera-off fallback tile. */
export default function SelfView({ isEnabled }: SelfViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Point | null>(null);
  const [hasVideo, setHasVideo] = useState(false);
  const [pos, setPos] = useState<Point | null>(null);
  const [isDragging, setDragging] = useState(false);

  useEffect(() => {
    if (!isEnabled || !navigator.mediaDevices?.getUserMedia) {
      setHasVideo(false);
      return;
    }
    let stream: MediaStream | null = null;
    let disposed = false;
    navigator.mediaDevices
      .getUserMedia({ video: { width: 320, height: 240, facingMode: "user" }, audio: false })
      .then((s) => {
        if (disposed) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = s;
        setHasVideo(true);
      })
      .catch(() => setHasVideo(false));
    return () => {
      disposed = true;
      stream?.getTracks().forEach((t) => t.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
      setHasVideo(false);
    };
  }, [isEnabled]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const offset = dragRef.current;
    const rect = boxRef.current?.getBoundingClientRect();
    if (!offset || !rect) return;
    const maxX = window.innerWidth - rect.width - EDGE;
    const maxY = window.innerHeight - rect.height - EDGE;
    setPos({
      x: Math.min(maxX, Math.max(EDGE, e.clientX - offset.x)),
      y: Math.min(maxY, Math.max(EDGE, e.clientY - offset.y)),
    });
  };

  const onPointerUp = () => {
    dragRef.current = null;
    setDragging(false);
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const right = window.innerWidth - rect.width - EDGE;
    const bottom = Math.max(EDGE, window.innerHeight - rect.height - DOCK_CLEARANCE);
    setPos({
      x: rect.left + rect.width / 2 < window.innerWidth / 2 ? EDGE : right,
      y: rect.top + rect.height / 2 < window.innerHeight / 2 ? EDGE : bottom,
    });
  };

  return (
    <div
      ref={boxRef}
      className={styles.selfView}
      style={pos ? { left: pos.x, top: pos.y, right: "auto" } : undefined}
      data-dragging={isDragging}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      aria-label="Your camera. Drag to move."
      role="group"
    >
      <video ref={videoRef} className={styles.selfVideo} autoPlay playsInline muted hidden={!hasVideo} />
      {!hasVideo && (
        <div className={styles.selfOff}>
          <Icon name="camOff" size={18} />
          <span>Camera off</span>
        </div>
      )}
    </div>
  );
}
