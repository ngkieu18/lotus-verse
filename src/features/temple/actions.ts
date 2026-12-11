export const altarActions = [
  { id: "fortune", label: "Rút quẻ năm mới" },
  { id: "guidance", label: "Vị thần của những quyết định" },
  { id: "merit-box", label: "Bỏ thùng công đức" },
  { id: "wooden-fish", label: "Gõ mõ tích công đức" },
  { id: "incense", label: "Thắp nhang" },
] as const;

export type AltarActionId = (typeof altarActions)[number]["id"];
