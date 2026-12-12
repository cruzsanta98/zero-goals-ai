import type { Fixture } from "./types";

const BASE_URL = "https://v3.football.api-sports.io";

type ApiFootballResponse<T> = {
  errors?: unknown;
  response?: T[];
  results?: number;
};

type RawFixture = {
  fixture: { id: number; date: string; status: { short: string } };
  league: { id: number; name: string; country: string; season: number };
  teams: { home: { name: string }; away: { name: string } };
};

export class ProviderError extends Error {
  constructor(public code: "NOT_CONFIGURED" | "RATE_LIMITED" | "UPSTREAM_ERROR" | "INVALID_RESPONSE", message: string) {
    super(message);
    this.name = "ProviderError";
  }
}

async function request<T>(path: string, params: Record<string, string>) {
  const key = process.env.FOOTBALL_DATA_API_KEY;
  if (!key) throw new ProviderError("NOT_CONFIGURED", "La clé API-Football n'est pas configurée.");
  const url = new URL(path, BASE_URL);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  const response = await fetch(url, {
    headers: { "x-apisports-key": key },
    next: { revalidate: 900 }
  });
  if (response.status === 429) throw new ProviderError("RATE_LIMITED", "Quota fournisseur atteint. Réessayez après réinitialisation.");
  if (!response.ok) throw new ProviderError("UPSTREAM_ERROR", `Le fournisseur a répondu HTTP ${response.status}.`);
  const json = await response.json() as ApiFootballResponse<T>;
  if (json.errors && Object.keys(json.errors as object).length) {
    throw new ProviderError("UPSTREAM_ERROR", "Le fournisseur a retourné une erreur de validation ou de quota.");
  }
  if (!Array.isArray(json.response)) throw new ProviderError("INVALID_RESPONSE", "Format de réponse fournisseur inattendu.");
  return json.response;
}

export async function getFixtures(date: string): Promise<Fixture[]> {
  const rows = await request<RawFixture>("/fixtures", { date, timezone: "Europe/Paris" });
  return rows.map(row => ({
    id: String(row.fixture.id),
    home: row.teams.home.name,
    away: row.teams.away.name,
    competition: row.league.name,
    kickoff: row.fixture.date,
    source: "API-Football",
    fetchedAt: new Date().toISOString(),
    status: row.fixture.status.short === "NS" || row.fixture.status.short === "TBD" ? "scheduled" : row.fixture.status.short === "FT" ? "finished" : "postponed"
  }));
}

export type RecentTeamMatch = {
  fixtureId: number;
  date: string;
  home: string;
  away: string;
  homeGoals: number | null;
  awayGoals: number | null;
  isHome: boolean;
};

export async function getRecentTeamMatches(teamId: number, season: number, last = 10): Promise<RecentTeamMatch[]> {
  const rows = await request<RawFixture>("/fixtures", { team: String(teamId), season: String(season), last: String(Math.min(10, Math.max(5, last))) });
  return rows.map(row => ({
    fixtureId: row.fixture.id,
    date: row.fixture.date,
    home: row.teams.home.name,
    away: row.teams.away.name,
    homeGoals: null,
    awayGoals: null,
    isHome: false
  }));
}
