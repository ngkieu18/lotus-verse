export const altarActions = [
  { id: "fortune", label: "Xin xăm" },
  { id: "guidance", label: "Vị thần của những quyết định" },
  { id: "merit-box", label: "Cúng dường" },
  { id: "wooden-fish", label: "Gõ mõ tích công đức" },
  { id: "incense", label: "Thắp nhang" },
] as const;

export type AltarActionId = (typeof altarActions)[number]["id"];
