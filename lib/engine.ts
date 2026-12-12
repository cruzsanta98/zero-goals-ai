export type MatchInput = {
  id: string;
  home: string;
  away: string;
  competition: string;
  kickoff: string;
  homeAttack: number;
  homeDefense: number;
  awayAttack: number;
  awayDefense: number;
  dataQuality: number;
};

export type Prediction = MatchInput & {
  lambdaHome: number;
  lambdaAway: number;
  homeWinAndBtts: number;
  awayWinAndBtts: number;
  drawAndBtts: number;
  recommendation: "1 + GG" | "2 + GG" | "AUCUNE";
  confidence: number;
  warning: string | null;
};

function poisson(k: number, lambda: number): number {
  let factorial = 1;
  for (let i = 2; i <= k; i++) factorial *= i;
  return Math.exp(-lambda) * Math.pow(lambda, k) / factorial;
}

export function predictMatch(match: MatchInput): Prediction {
  // Attack/defence ratings are relative multipliers around a neutral goal baseline.
  const lambdaHome = clamp(1.35 * match.homeAttack * match.awayDefense, 0.15, 4.5);
  const lambdaAway = clamp(1.10 * match.awayAttack * match.homeDefense, 0.15, 4.5);
  let homeWinAndBtts = 0;
  let awayWinAndBtts = 0;
  let drawAndBtts = 0;

  for (let h = 0; h <= 8; h++) {
    for (let a = 0; a <= 8; a++) {
      const p = poisson(h, lambdaHome) * poisson(a, lambdaAway);
      if (h > a && h > 0 && a > 0) homeWinAndBtts += p;
      else if (a > h && h > 0 && a > 0) awayWinAndBtts += p;
      else if (a === h && h > 0) drawAndBtts += p;
    }
  }

  const best = Math.max(homeWinAndBtts, awayWinAndBtts);
  const recommendation =
    match.dataQuality < 0.7 || best < 0.18
      ? "AUCUNE"
      : homeWinAndBtts >= awayWinAndBtts ? "1 + GG" : "2 + GG";

  return {
    ...match,
    lambdaHome,
    lambdaAway,
    homeWinAndBtts,
    awayWinAndBtts,
    drawAndBtts,
    recommendation,
    confidence: Math.round(best * 100),
    warning: match.dataQuality < 0.7 ? "Données insuffisantes : analyse indicative uniquement." : null
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function percent(value: number) {
  return `${(value * 100).toFixed(1)} %`;
}
