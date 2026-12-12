import { describe, expect, it } from "vitest";
import { brierScore, calibrationBuckets } from "./backtest";

describe("backtest metrics", () => {
  it("calculates Brier score", () => {
    expect(brierScore([{ probability: 0.8, outcome: 1 }, { probability: 0.2, outcome: 0 }])).toBeCloseTo(0.04);
  });
  it("returns null for an empty sample", () => {
    expect(brierScore([])).toBeNull();
  });
  it("preserves sample size across calibration buckets", () => {
    const rows = [{ probability: 0.1, outcome: 0 as const }, { probability: 0.7, outcome: 1 as const }];
    expect(calibrationBuckets(rows).reduce((sum, bucket) => sum + bucket.count, 0)).toBe(2);
  });
});
