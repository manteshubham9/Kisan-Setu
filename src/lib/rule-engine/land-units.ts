import type { FarmerProfileInput } from "../api/types";

export type LandUnit = "HECTARE" | "ACRE" | "GUNTHA" | "BIGHA";

export const HECTARES_PER_UNIT: Record<LandUnit, number> = {
  HECTARE: 1,
  ACRE: 1 / 2.47105381,
  GUNTHA: 1 / 98.8421526, // 40 gunthas per acre
  BIGHA: 0.25, // Standard north/west India reference (~0.62 acres; actual regional bigha varies)
};

export interface ConvertedLandArea {
  hectares: number;
  acres: number;
  gunthas: number;
  bighas: number;
}

export function convertLandArea(value: number, fromUnit: LandUnit): ConvertedLandArea {
  const safe = Number.isFinite(value) && value > 0 ? value : 0;
  const hectares = safe * HECTARES_PER_UNIT[fromUnit];
  return {
    hectares,
    acres: hectares / HECTARES_PER_UNIT.ACRE,
    gunthas: hectares / HECTARES_PER_UNIT.GUNTHA,
    bighas: hectares / HECTARES_PER_UNIT.BIGHA,
  };
}

export function classifyLandRangeFromHectares(
  hectares: number,
): NonNullable<FarmerProfileInput["landRange"]> {
  if (!Number.isFinite(hectares) || hectares <= 0) return "NONE";
  if (hectares <= 1) return "UP_TO_1_HA";
  if (hectares <= 2) return "1_TO_2_HA";
  if (hectares <= 5) return "2_TO_5_HA";
  return "ABOVE_5_HA";
}

export function getLandRangeThresholds(unit: LandUnit): Record<
  NonNullable<FarmerProfileInput["landRange"]>,
  string
> {
  const factor = 1 / HECTARES_PER_UNIT[unit];
  const fmt = (ha: number) => {
    const val = ha * factor;
    return val >= 10 ? String(Math.round(val)) : val.toFixed(1).replace(/\.0$/, "");
  };
  const label =
    unit === "HECTARE"
      ? "hectares"
      : unit === "ACRE"
        ? "acres"
        : unit === "GUNTHA"
          ? "gunthas"
          : "bighas (approx.)";

  return {
    NONE: `No farmland (0 ${label})`,
    UP_TO_1_HA: `Up to ${fmt(1)} ${label} (${unit === "HECTARE" ? "up to 2.5 acres" : "up to 1 ha"})`,
    "1_TO_2_HA": `${fmt(1)} to ${fmt(2)} ${label} (${unit === "HECTARE" ? "2.5 to 5 acres" : "1 to 2 ha"})`,
    "2_TO_5_HA": `${fmt(2)} to ${fmt(5)} ${label} (${unit === "HECTARE" ? "5 to 12.5 acres" : "2 to 5 ha"})`,
    ABOVE_5_HA: `Above ${fmt(5)} ${label} (${unit === "HECTARE" ? "12.5+ acres" : "5+ ha"})`,
  };
}
