import type { RouteGeometry } from './routeMap';

// When the line is drawn how far: travels at a steady pace and pauses at each stop.
export function buildTimeline(geometry: RouteGeometry): RouteTimeline {
  const { points, stops } = geometry;
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  const keys: Key[] = [{ time: 0, length: 0 }];
  let time = 0;
  for (let i = 1; i < points.length; i++) {
    time += (lengths[i] - lengths[i - 1]) / SPEED;
    keys.push({ time, length: lengths[i] });
    if (stops.includes(i)) {
      time += PAUSE;
      keys.push({ time, length: lengths[i] });
    }
  }
  return { points, lengths, stopLengths: stops.map((s) => lengths[s]), keys, duration: time, total: lengths[lengths.length - 1] };
}

export function lengthAt(timeline: RouteTimeline, time: number): number {
  const { keys } = timeline;
  if (time >= timeline.duration) return timeline.total;
  const i = keys.findIndex((k) => k.time > time);
  const a = keys[i - 1];
  const b = keys[i];
  return a.length + ((b.length - a.length) * (time - a.time)) / (b.time - a.time);
}

export function pointAt(timeline: RouteTimeline, length: number): [number, number] {
  const { points, lengths } = timeline;
  const i = Math.max(1, lengths.findIndex((l) => l >= length));
  const span = lengths[i] - lengths[i - 1] || 1;
  const f = Math.min(1, (length - lengths[i - 1]) / span);
  return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * f, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * f];
}

export function stopsReached(timeline: RouteTimeline, length: number): number {
  return timeline.stopLengths.filter((l) => l <= length + 0.5).length;
}

export interface RouteTimeline {
  points: [number, number][];
  lengths: number[];
  stopLengths: number[];
  keys: Key[];
  duration: number;
  total: number;
}

interface Key {
  time: number;
  length: number;
}

// Map units per millisecond.
const SPEED = 0.3;
const PAUSE = 1100;
