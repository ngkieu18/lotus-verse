import { hall } from "./hall.ts";
import { donationStation, fortuneStation, officiantSeat } from "./altar.ts";

export const meditationSeatLayout = hall.seatRows.flatMap((z, row) => hall.seatColumns.flatMap((x, column) => ([
  { id: `meditation-left-${row + 1}-${column + 1}`, side: "left" as const, position: [-x, 0, z] as const, rotation: 0, interactionRange: 1.5 },
  { id: `meditation-right-${row + 1}-${column + 1}`, side: "right" as const, position: [x, 0, z] as const, rotation: 0, interactionRange: 1.5 },
])));

export const ritualStations = { "wooden-fish": officiantSeat, fortune: fortuneStation, "merit-box": donationStation };
export const templeSeatLayout = [...meditationSeatLayout, ...Object.values(ritualStations)];
