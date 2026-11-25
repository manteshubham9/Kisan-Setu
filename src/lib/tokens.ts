export const BRAND_TOKENS = {
  primary: "#0F5C5C",
  primaryHover: "#0B4646",
  onPrimary: "#FFFFFF",
  accent: "#E8A317",
  onAccent: "#1C2321",
  warm: "#B5472B",
  onWarm: "#FFFFFF",
  surfaceSand: "#F7F2E8",
  surfaceWhite: "#FFFFFF",
  surfaceSubtle: "#EFE8DA",
  textInk: "#1C2321",
  textMuted: "#47524E",
  borderSubtle: "#D6CFC0",
} as const;

export const OUTDOOR_TOKENS = {
  primary: "#083D3D",
  onPrimary: "#FFFFFF",
  accent: "#FFB800",
  onAccent: "#000000",
  warm: "#99260C",
  onWarm: "#FFFFFF",
  surfaceSand: "#FFFFFF",
  surfaceWhite: "#FFFFFF",
  surfaceSubtle: "#F4F4F4",
  textInk: "#000000",
  textMuted: "#1F2937",
  borderSubtle: "#111111",
} as const;

export const TRUST_CLASS_TOKENS = {
  VERIFIED: {
    bg: "#E8F6EC",
    text: "#146C2E",
    border: "#1F8A3F",
  },
  PRELIMINARY: {
    bg: "#EEF2FF",
    text: "#3730A3",
    border: "#4F46E5",
  },
  ESTIMATE: {
    bg: "#FEF3C7",
    text: "#78350F",
    border: "#B45309",
  },
  SELF_REPORTED: {
    bg: "#F1F5F9",
    text: "#334155",
    border: "#64748B",
  },
  LIVE_CONFIRMED: {
    bg: "#EFF6FF",
    text: "#1E40AF",
    border: "#2563EB",
  },
} as const;

export const SPACING_SCALE = [4, 8, 12, 16, 24, 32, 48, 64] as const;
export const RADIUS_SCALE = { input: 8, card: 16, sheet: 24, chip: 9999 } as const;
export const BREAKPOINTS = [360, 480, 768, 1024, 1280] as const;
