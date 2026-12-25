export type PlayerState = "idle" | "walking" | "running" | "sitting" | "ritual-standing";

export type RitualAction = "wooden-fish" | "fortune" | "merit-box";
export type RitualSeatCommand = { id: number; kind: "sit" | "stand"; ritual: RitualAction; placement?: { position: readonly [number, number, number]; rotation: number } };

export type Collider = {
  id: string;
  radius?: number;
  position: readonly [number, number, number];
  size: readonly [number, number, number];
};

export type InteractableType = "altar" | "meditation-seat" | "release-point";

export type Interactable = {
  id: string;
  type: InteractableType;
  label: string;
  position: readonly [number, number, number];
  zone: { center: readonly [number, number, number]; size: readonly [number, number, number] };
  range: number;
  enabled: boolean;
};

export type MeditationSeat = {
  id: string;
  label?: string;
  ritual?: RitualAction;
  occupiedLabel?: string;
  position: readonly [number, number, number];
  rotation: number;
  interactionRange: number;
  occupiedBy: string | null;
};
