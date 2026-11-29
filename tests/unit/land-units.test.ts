import { describe, expect, it } from "vitest";
import {
  classifyLandRangeFromHectares,
  convertLandArea,
  getLandRangeThresholds,
} from "@/lib/rule-engine/land-units";

describe("Land unit converter (pure TypeScript)", () => {
  it("converts acres, hectares, gunthas, and bighas accurately", () => {
    const oneHectare = convertLandArea(1, "HECTARE");
    expect(oneHectare.hectares).toBe(1);
    expect(oneHectare.acres).toBeCloseTo(2.471, 2);
    expect(oneHectare.gunthas).toBeCloseTo(98.84, 1);
    expect(oneHectare.bighas).toBeCloseTo(4, 2);

    const fortyGunthas = convertLandArea(40, "GUNTHA");
    expect(fortyGunthas.acres).toBeCloseTo(1, 2);
    expect(fortyGunthas.hectares).toBeCloseTo(0.4047, 3);
  });

  it("classifies hectares into scheme land holding bands", () => {
    expect(classifyLandRangeFromHectares(0)).toBe("NONE");
    expect(classifyLandRangeFromHectares(0.8)).toBe("UP_TO_1_HA");
    expect(classifyLandRangeFromHectares(1.5)).toBe("1_TO_2_HA");
    expect(classifyLandRangeFromHectares(3.2)).toBe("2_TO_5_HA");
    expect(classifyLandRangeFromHectares(6)).toBe("ABOVE_5_HA");
  });

  it("formats readable labels for every unit", () => {
    expect(getLandRangeThresholds("ACRE").UP_TO_1_HA).toContain("acres");
    expect(getLandRangeThresholds("GUNTHA").UP_TO_1_HA).toContain("gunthas");
    expect(getLandRangeThresholds("BIGHA").UP_TO_1_HA).toContain("bighas");
    expect(getLandRangeThresholds("HECTARE").UP_TO_1_HA).toContain("hectares");
  });
});
