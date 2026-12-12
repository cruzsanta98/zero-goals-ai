export type Fixture = {
  id: string;
  home: string;
  away: string;
  competition: string;
  kickoff: string;
  source: string;
  fetchedAt: string;
  status: "scheduled" | "live" | "finished" | "postponed" | "unknown";
};

export type TeamMetrics = {
  team: string;
  matches: number;
  goalsForPerMatch: number;
  goalsAgainstPerMatch: number;
  homeOrAway: "home" | "away";
  source: string;
  fetchedAt: string;
};

export type ProviderResult<T> =
  | { ok: true; data: T[]; source: string; fetchedAt: string }
  | { ok: false; error: "NOT_CONFIGURED" | "RATE_LIMITED" | "UNAVAILABLE" | "INVALID_DATA"; message: string };

export function isFresh(timestamp: string, maxAgeHours = 24, now = Date.now()) {
  const value = Date.parse(timestamp);
  return Number.isFinite(value) && now - value >= 0 && now - value <= maxAgeHours * 3_600_000;
}
