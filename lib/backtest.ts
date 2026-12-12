export type EvaluatedPrediction = {
  probability: number;
  outcome: 0 | 1;
};

export function brierScore(rows: EvaluatedPrediction[]): number | null {
  if (!rows.length) return null;
  return rows.reduce((sum, row) => sum + (row.probability - row.outcome) ** 2, 0) / rows.length;
}

export function calibrationBuckets(rows: EvaluatedPrediction[], bucketCount = 5) {
  return Array.from({ length: bucketCount }, (_, index) => {
    const lower = index / bucketCount;
    const upper = (index + 1) / bucketCount;
    const bucket = rows.filter(row => row.probability >= lower && (index === bucketCount - 1 ? row.probability <= upper : row.probability < upper));
    return {
      range: `${Math.round(lower * 100)}–${Math.round(upper * 100)} %`,
      count: bucket.length,
      meanPredicted: bucket.length ? bucket.reduce((s, r) => s + r.probability, 0) / bucket.length : null,
      observedRate: bucket.length ? bucket.reduce((s, r) => s + r.outcome, 0) / bucket.length : null
    };
  });
}
