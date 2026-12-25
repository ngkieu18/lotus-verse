export const altarDimensions = { position: [0, 0, -8.7], width: 8, depth: 4, height: 1.15 } as const;
const [altarX, , altarZ] = altarDimensions.position;
const vaseEnvelope = { footprint: [1.48, 1.06], height: 1.2 } as const;
const fishPedestalRadius = 0.417;

export const altarDisplay = {
  table: {
    position: [altarX, 0, altarZ] as const,
    size: [altarDimensions.width, altarDimensions.height, altarDimensions.depth] as const,
    tabletop: {
      position: [altarX, 1.2, altarZ] as const,
      size: [7.5, 0.16, 3.8] as const,
    },
  },
  buddha: {
    asset: "/assets/models/altar/kamakura-great-buddha-statue.glb",
    // The verified front view faces +Z without additional yaw.
    rotationY: 0,
    position: [altarX, 1.28, altarZ - 0.18] as const,
    targetHeight: 3.4,
    maxFootprint: [3.5, 3.1] as const,
    bronze: { color: "#704b2e", metalness: 0.78, roughness: 0.5 },
  },
  ritualProps: {
    incenseBurner: {
      id: "incense-burner",
      position: [altarX, 1.28, altarZ + 1.67] as const,
      rotation: [0, 0, 0] as const,
      footprint: [0.46, 0.46] as const,
      height: 0.72,
      incenseCount: 3,
    },
    woodenFish: {
      id: "wooden-fish",
      position: [2.35, 0, altarZ + altarDimensions.depth / 2 + 0.2 + fishPedestalRadius] as const,
      rotation: [0, 0, 0] as const,
      footprint: [1.52, 0.86] as const,
      height: 0.52,
      platformHeight: 0.12,
      mallet: {
        id: "wooden-fish-mallet",
        position: [0.93, 0, -0.03] as const,
        rotation: [-Math.PI / 2, 0, 53 * Math.PI / 180] as const,
        swing: { reach: 0.46, lift: 0.22, turn: 0.15 },
      },
    },
    fortuneSticks: {
      id: "fortune-sticks",
      position: [-2.35, 1.28, altarZ + 1.5] as const,
      footprint: [0.48, 0.48] as const,
      stickCount: 10,
    },
    donationBox: {
      id: "donation-box",
      position: [-3.65, 0, altarZ + altarDimensions.depth / 2 + 0.52] as const,
      rotation: [0, 0, 0] as const,
      footprint: [1, 0.78] as const,
      height: 0.98,
      size: [0.82, 0.96, 0.66] as const,
    },
    lotusFlowers: [
      { id: "lotus-left", position: [-2.57, 1.28, altarZ - 0.8] as const, rotation: [0, 0, 0] as const, ...vaseEnvelope },
      { id: "lotus-right", position: [2.57, 1.28, altarZ - 0.8] as const, rotation: [0, 0, 0] as const, ...vaseEnvelope },
    ],
    altarLamps: [
      { id: "altar-lamp-left", position: [-3.15, 1.28, altarZ + 0.25] as const, rotation: [0, 0, 0] as const, footprint: [0.56, 0.56] as const, height: 0.76 },
      { id: "altar-lamp-right", position: [3.15, 1.28, altarZ + 0.25] as const, rotation: [0, 0, 0] as const, footprint: [0.56, 0.56] as const, height: 0.76 },
    ],
  },
  colors: {
    cinnabar: "#7b2925",
    bronze: "#b68a45",
  },
} as const;

const { woodenFish, donationBox } = altarDisplay.ritualProps;
const [fishX, , fishZ] = woodenFish.position;
export const officiantSeat = {
  id: "wooden-fish-officiant",
  position: [fishX, 0, fishZ + 1],
  rotation: 0,
  interactionRange: 0.9,
  label: "Ngồi gõ mõ",
  ritual: "wooden-fish",
  occupiedLabel: "Vị trí gõ mõ đang có người sử dụng.",
} as const;

export const fortuneStation = {
  id: "fortune-officiant",
  position: [altarDisplay.ritualProps.fortuneSticks.position[0], 0, altarZ + altarDimensions.depth / 2 + 0.41],
  rotation: 0,
  interactionRange: 0.86,
  label: "Xin xăm",
  ritual: "fortune",
  occupiedLabel: "Vị trí xin xăm đang có người sử dụng.",
} as const;

// Ground contacts measured after uniform fitting.
export const ritualFloorColliders = [
  { id: woodenFish.id, position: [fishX, 0.06, fishZ], size: [fishPedestalRadius * 2, 0.12, fishPedestalRadius * 2], radius: fishPedestalRadius },
  { id: donationBox.id, position: [donationBox.position[0], 0.47, donationBox.position[2]], size: [donationBox.size[0], 0.94, donationBox.size[2]] },
] as const;

// Floor: 24 m / (6 repeats * 8 tiles) = 0.5 m per tile.
export const incensePlacement = {
  position: [altarDisplay.ritualProps.incenseBurner.position[0], 0, altarZ + altarDimensions.depth / 2 + 1.5 * 0.5] as const,
  rotation: 0,
} as const;

export const donationStation = {
  id: "donation-officiant",
  position: [donationBox.position[0], 0, donationBox.position[2] + donationBox.size[2] / 2 + 0.8],
  rotation: 0,
  interactionRange: 0,
  label: "Cúng dường",
  ritual: "merit-box",
  occupiedLabel: "Vị trí cúng dường đang có người sử dụng.",
} as const;
