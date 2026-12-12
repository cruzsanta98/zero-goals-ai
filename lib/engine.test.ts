import { describe, expect, it } from "vitest";
import { predictMatch } from "./engine";

const baseline = {
  id: "test-1",
  home: "Home",
  away: "Away",
  competition: "Test league",
  kickoff: "2026-12-12T18:00:00Z",
  homeAttack: 1,
  homeDefense: 1,
  awayAttack: 1,
  awayDefense: 1,
  dataQuality: 0.9
};

describe("predictMatch", () => {
  it("returns bounded probabilities", () => {
    const result = predictMatch(baseline);
    for (const probability of [result.homeWinAndBtts, result.awayWinAndBtts, result.drawAndBtts]) {
      expect(probability).toBeGreaterThanOrEqual(0);
      expect(probability).toBeLessThanOrEqual(1);
    }
  });

  it("refuses recommendations when data quality is low", () => {
    expect(predictMatch({ ...baseline, dataQuality: 0.4 }).recommendation).toBe("AUCUNE");
  });

  it("favours the home market when home attack is substantially stronger", () => {
    const result = predictMatch({ ...baseline, homeAttack: 2, awayAttack: 0.55 });
    expect(result.homeWinAndBtts).toBeGreaterThan(result.awayWinAndBtts);
  });
});
