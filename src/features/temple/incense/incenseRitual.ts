export type IncensePhase = "idle" | "lighting" | "bowing" | "planting" | "lit";

export type IncenseAudioEvent = "ignition" | "bow" | "plant";

export type IncenseStickSlot = {
  readonly x: number;
  readonly z: number;
  readonly rx: number;
  readonly rz: number;
  // Tọa độ đầu nhang (cục bộ so với gốc group lư hương) sau khi xoay Euler XYZ
  readonly tipLocal: readonly [number, number, number];
};

export const INCENSE_STICK_BASE_Y = 0.318;
export const INCENSE_STICK_LENGTH = 0.396;

export const INCENSE_STICKS: readonly IncenseStickSlot[] = [
  { x: -0.036, z: -0.012, rx: 0.035, rz: 0.065, tipLocal: [-0.036 - Math.sin(0.065) * 0.398, 0.318 + Math.cos(0.035) * Math.cos(0.065) * 0.398, -0.012 + Math.sin(0.035) * Math.cos(0.065) * 0.398] },
  { x: 0.0, z: 0.015, rx: 0.045, rz: 0.0, tipLocal: [0, 0.318 + Math.cos(0.045) * 0.398, 0.015 + Math.sin(0.045) * 0.398] },
  { x: 0.036, z: -0.012, rx: 0.035, rz: -0.065, tipLocal: [0.036 + Math.sin(0.065) * 0.398, 0.318 + Math.cos(0.035) * Math.cos(0.065) * 0.398, -0.012 + Math.sin(0.035) * Math.cos(0.065) * 0.398] },
];

export const INCENSE_WISH_PRESETS = [
  "Cầu bình an",
  "Cầu sức khỏe",
  "Nguyện sống thiện lành",
] as const;

export const INCENSE_TIMELINE = {
  lightingDuration: 1.8,
  bowCount: 3,
  bowCycleDuration: 1.6,
  plantingDuration: 1.4,
} as const;

export const INCENSE_COLORS = {
  stem: "#a62019",
  coat: "#9c7a54",
  emberLit: "#ff551a",
  emberEmissive: "#ff3800",
  emberUnlit: "#594b41",
  tipAsh: "#b7afa5",
  smoke: "#cfc8bd",
  gold: "#d7ad5c",
  bronze: "#b68a45",
  cinnabar: "#7b2925",
  button: "#9b4b35",
  panelBg: "#211b16",
  sleeve: "#46675c",
  skin: "#d4ad83",
} as const;

export function isHoldingIncense(phase: IncensePhase): boolean {
  return phase === "lighting" || phase === "bowing" || phase === "planting";
}

export function advanceIncensePhase(current: IncensePhase, next: IncensePhase): IncensePhase {
  const sequence: readonly IncensePhase[] = ["idle", "lighting", "bowing", "planting", "lit"];
  return current !== "idle" && sequence[sequence.indexOf(current) + 1] === next ? next : current;
}
