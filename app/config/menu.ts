export const MODES = {
  HEART: "HEART",
  EARTH: "EARTH",
  TEXT: "TEXT",
  NOEL: "NOEL",
} as const;

export const MENU_ITEMS = [
  { id: MODES.HEART, label: "HEART" },
  { id: MODES.EARTH, label: "EARTH" },
  { id: MODES.TEXT, label: "TEXT" },
  { id: MODES.NOEL, label: "NOEL" },
] as const;
