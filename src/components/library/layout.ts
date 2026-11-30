/** Reading-room layout: notes grouped into topic bookcases standing on an arc around the reader. Pure math, no React. */
import * as THREE from "three";
import type { NoteCard } from "@/lib/types";
import { coverColors } from "@/lib/covers";
import { hashString, noteCover } from "../libraryUtils";

export const UNDERRATED = "underrated";
export const SHELF_ROWS = 4;
export const CASE_W = 2.3;
export const CASE_H = 3.0;
export const CASE_D = 0.42;
export const ROOM_R = 7.2;
const ROW_H = CASE_H / SHELF_ROWS;
const BOARD = 0.05;
const INNER_W = CASE_W - 0.16;
const CASE_STEP = (CASE_W + 0.5) / ROOM_R; // radians between case centres
const SMALL_TOPIC = 5;
const MISC = "more topics";

export interface CaseSpec {
  index: number;
  topic: string;
  count: number;
  angle: number;
  matrix: THREE.Matrix4;
  /** World position of the case's front centre, and where the camera stands to read it. */
  front: THREE.Vector3;
  eye: THREE.Vector3;
}

export interface BookSpec {
  note: NoteCard;
  caseIndex: number;
  /** Position and size in the case's local frame (+z faces the room centre). */
  local: THREE.Vector3;
  size: THREE.Vector3;
  color: string;
  isUnderrated: boolean;
  matrix: THREE.Matrix4;
  /** Status LED near the head of the spine. */
  ledMatrix: THREE.Matrix4;
}

export interface Room { cases: CaseSpec[]; books: BookSpec[] }

export const shelfOf = (n: NoteCard): string => (n.tags.includes(UNDERRATED) ? UNDERRATED : (n.tags[0]?.toLowerCase() ?? "untagged"));

/** Topic order: underrated first, then biggest topics; topics under 5 books share one "more topics" case. */
export function groupTopics(notes: NoteCard[]): [string, NoteCard[]][] {
  const byTopic = new Map<string, NoteCard[]>();
  for (const n of notes) byTopic.set(shelfOf(n), [...(byTopic.get(shelfOf(n)) ?? []), n]);
  const misc: NoteCard[] = [];
  const big: [string, NoteCard[]][] = [];
  for (const [t, list] of byTopic) {
    if (t !== UNDERRATED && list.length < SMALL_TOPIC) misc.push(...list);
    else big.push([t, list]);
  }
  big.sort((a, b) => (a[0] === UNDERRATED ? -1 : b[0] === UNDERRATED ? 1 : b[1].length - a[1].length));
  return misc.length ? [...big, [MISC, misc]] : big;
}

function bookSize(slug: string): THREE.Vector3 {
  const h = hashString(slug);
  return new THREE.Vector3(0.075 + ((h % 100) / 100) * 0.06, ROW_H * (0.62 + (((h >> 8) % 100) / 100) * 0.26), CASE_D * (0.72 + (((h >> 16) % 100) / 100) * 0.2));
}

/** Fills rows left to right; a topic that overflows its case continues in the next one. */
function shelveTopic(list: NoteCard[]): { note: NoteCard; local: THREE.Vector3; size: THREE.Vector3; caseOffset: number }[] {
  const out: { note: NoteCard; local: THREE.Vector3; size: THREE.Vector3; caseOffset: number }[] = [];
  let row = 0;
  let caseOffset = 0;
  let cursor = -INNER_W / 2;
  let inRow = 0;
  // Spread a small topic over every shelf instead of stacking it on the top two.
  const perRow = Math.max(4, Math.ceil(list.length / SHELF_ROWS));
  for (const note of list) {
    const size = bookSize(note.slug);
    if (cursor + size.x > INNER_W / 2 || inRow >= perRow) {
      inRow = 0;
      row++;
      cursor = -INNER_W / 2;
      if (row >= SHELF_ROWS) [row, caseOffset] = [0, caseOffset + 1];
    }
    const baseY = CASE_H - (row + 1) * ROW_H + BOARD / 2;
    out.push({ note, size, caseOffset, local: new THREE.Vector3(cursor + size.x / 2, baseY + size.y / 2, CASE_D / 2 - size.z / 2) });
    cursor += size.x + 0.006;
    inRow++;
  }
  return out;
}

export function buildRoom(notes: NoteCard[]): Room {
  const placed = groupTopics(notes).map(([topic, list]) => ({ topic, shelved: shelveTopic(list) }));
  const caseCount = placed.reduce((s, p) => s + (p.shelved.at(-1)?.caseOffset ?? 0) + 1, 0);
  const start = -((caseCount - 1) * CASE_STEP) / 2;
  const cases: CaseSpec[] = [];
  const books: BookSpec[] = [];
  for (const { topic, shelved } of placed) {
    const first = cases.length;
    const spans = (shelved.at(-1)?.caseOffset ?? 0) + 1;
    for (let k = 0; k < spans; k++) {
      const index = cases.length;
      const angle = start + index * CASE_STEP;
      const pos = new THREE.Vector3(Math.sin(angle) * ROOM_R, 0, -Math.cos(angle) * ROOM_R);
      const matrix = new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -angle, 0)), new THREE.Vector3(1, 1, 1));
      const front = new THREE.Vector3(0, CASE_H / 2 + 0.2, CASE_D / 2).applyMatrix4(matrix);
      const eye = new THREE.Vector3(Math.sin(angle) * (ROOM_R - 4.6), 1.7, -Math.cos(angle) * (ROOM_R - 4.6));
      cases.push({ index, topic, count: shelved.filter((b) => b.caseOffset === k).length, angle, matrix, front, eye });
    }
    for (const b of shelved) {
      const spec = cases[first + b.caseOffset];
      const local = new THREE.Matrix4().compose(b.local, new THREE.Quaternion(), b.size);
      const ledAt = b.local.clone().add(new THREE.Vector3(0, b.size.y / 2 - 0.07, b.size.z / 2 + 0.006));
      const led = new THREE.Matrix4().compose(ledAt, new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
      books.push({
        note: b.note, caseIndex: spec.index, local: b.local, size: b.size, isUnderrated: topic === UNDERRATED,
        color: coverColors(noteCover(b.note, topic === UNDERRATED)).bg, matrix: spec.matrix.clone().multiply(local),
        ledMatrix: spec.matrix.clone().multiply(led),
      });
    }
  }
  return { cases, books };
}

/** Unit-box transforms for every board of every case (back, sides, top, bottom, shelves), drawn as one instanced mesh. */
export function caseBoards(cases: CaseSpec[]): THREE.Matrix4[] {
  const parts: [number, number, number, number, number, number][] = [
    [0, CASE_H / 2, -CASE_D / 2, CASE_W, CASE_H, 0.03],
    [-CASE_W / 2, CASE_H / 2, 0, 0.08, CASE_H, CASE_D],
    [CASE_W / 2, CASE_H / 2, 0, 0.08, CASE_H, CASE_D],
    [0, CASE_H + 0.06, 0.02, CASE_W + 0.16, 0.12, CASE_D + 0.06],
    ...Array.from({ length: SHELF_ROWS }, (_, r): [number, number, number, number, number, number] => [0, CASE_H - (r + 1) * ROW_H, 0, CASE_W - 0.1, BOARD, CASE_D]),
  ];
  return cases.flatMap((c) =>
    parts.map(([x, y, z, w, h, d]) => c.matrix.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d)))),
  );
}
