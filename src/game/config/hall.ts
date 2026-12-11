import { altarDimensions, ritualFloorColliders } from "./altar.ts";

const width = 16;
const length = 24;
const wallThickness = 0.35;
const doorWidth = 4;
const doorHeight = 4.2;
const doorFrameThickness = 0.16;
const wallCenterY = doorHeight / 2;
const sideWallCenterX = width / 2 - wallThickness / 2;
const endWallCenterZ = length / 2 - wallThickness / 2;
const frontWallSegmentWidth = (width - doorWidth) / 2;
const frontWallSegmentCenterX = doorWidth / 2 + frontWallSegmentWidth / 2;
const doorFrameCenterZ = length / 2 + wallThickness / 2;
const doorFrameSegments = [
  {
    id: "left-door-jamb",
    position: [-(doorWidth / 2 + doorFrameThickness / 2), doorHeight / 2, doorFrameCenterZ] as const,
    size: [doorFrameThickness, doorHeight, wallThickness] as const,
  },
  {
    id: "right-door-jamb",
    position: [doorWidth / 2 + doorFrameThickness / 2, doorHeight / 2, doorFrameCenterZ] as const,
    size: [doorFrameThickness, doorHeight, wallThickness] as const,
  },
] as const;

const wallSegments = [
  { id: "left-wall", position: [-sideWallCenterX, wallCenterY, 0] as const, size: [wallThickness, doorHeight, length] as const },
  { id: "right-wall", position: [sideWallCenterX, wallCenterY, 0] as const, size: [wallThickness, doorHeight, length] as const },
  { id: "back-wall", position: [0, wallCenterY, -endWallCenterZ] as const, size: [width, doorHeight, wallThickness] as const },
  { id: "front-left-wall", position: [-frontWallSegmentCenterX, wallCenterY, endWallCenterZ] as const, size: [frontWallSegmentWidth, doorHeight, wallThickness] as const },
  { id: "front-right-wall", position: [frontWallSegmentCenterX, wallCenterY, endWallCenterZ] as const, size: [frontWallSegmentWidth, doorHeight, wallThickness] as const },
] as const;

export const hall = {
  width,
  length,
  height: 8,
  wallThickness,
  doorWidth,
  doorHeight,
  doorFrame: {
    thickness: doorFrameThickness,
    depth: wallThickness,
    centerZ: doorFrameCenterZ,
    lintelWidth: doorWidth,
    lintelHeight: 0.32,
  },
  doorFrameSegments,
  frontWallZ: endWallCenterZ,
  frontWallSegments: [wallSegments[3], wallSegments[4]] as const,
  wallSegments,
  centerAisleWidth: 3,
  // Three.js characters face local -Z by default, toward the altar.
  spawn: { x: 0, y: 0, z: length / 2 - 1, facing: 0 },
  altar: altarDimensions,
  interactionZone: { center: [0, 0, -5.45] as const, size: [8, 2.2, 2.4] as const },
  seatRows: [-2.8, -0.8, 1.2, 3.2, 5.2] as const,
  seatColumns: [3.05, 5.1] as const,
  colliders: [
    ...wallSegments,
    ...doorFrameSegments,
    ...ritualFloorColliders,
    { id: "altar", position: [0, 0.58, -8.7] as const, size: [8, 1.15, 4] as const },
  ],
} as const;
