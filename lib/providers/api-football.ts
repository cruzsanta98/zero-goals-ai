import type { Fixture } from "./types";

const BASE_URL = "https://v3.football.api-sports.io";
type ApiFootballResponse<T> = { errors?: unknown; response?: T[]; results?: number };
type RawFixture = {
  fixture: { id: number; date: string; status: { short: string }; goals?: { home: number | null; away: number | null } };
  league: { id: number; name: string; country: string; season: number };
  teams: { home: { id: number; name: string }; away: { id: number; name: string } };
};
type RawTeamStats = {
  fixtures?: { played?: { home?: string; away?: string } };
  goals?: {
    for?: { average?: { home?: string; away?: string } };
    against?: { average?: { home?: string; away?: string } };
  };
};

export class ProviderError extends Error {
  constructor(public code: "NOT_CONFIGURED" | "RATE_LIMITED" | "UPSTREAM_ERROR" | "INVALID_RESPONSE" | "INSUFFICIENT_DATA", message: string) {
    super(message);
    this.name = "ProviderError";
  }
}

async function request<T>(path: string, params: Record<string, string>) {
  const key = process.env.FOOTBALL_DATA_API_KEY;
  if (!key) throw new ProviderError("NOT_CONFIGURED", "La clé API-Football n'est pas configurée.");
  const url = new URL(path, BASE_URL);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  const response = await fetch(url, { headers: { "x-apisports-key": key }, next: { revalidate: 900 } });
  if (response.status === 429) throw new ProviderError("RATE_LIMITED", "Quota fournisseur atteint. Réessayez après réinitialisation.");
  if (!response.ok) throw new ProviderError("UPSTREAM_ERROR", `Le fournisseur a répondu HTTP ${response.status}.`);
  const json = await response.json() as ApiFootballResponse<T>;
  if (json.errors && Object.keys(json.errors as object).length) {
    const details = Object.values(json.errors as Record<string, unknown>)
      .map(value => typeof value === "string" ? value : JSON.stringify(value))
      .filter(Boolean)
      .join("; ")
      .slice(0, 180);
    throw new ProviderError("UPSTREAM_ERROR", details
      ? `Le fournisseur a refusé la requête : ${details}`
      : "Le fournisseur a retourné une erreur de validation ou de quota.");
  }
  if (!Array.isArray(json.response)) throw new ProviderError("INVALID_RESPONSE", "Format de réponse fournisseur inattendu.");
  return json.response;
}

export function mapFixtureStatus(short: string): Fixture["status"] {
  const status = short.toUpperCase();
  if (["NS", "TBD"].includes(status)) return "scheduled";
  if (["FT", "AET", "PEN"].includes(status)) return "finished";
  if (["PST", "CANC", "ABD", "AWD", "WO"].includes(status)) return "postponed";
  if (["1H", "HT", "2H", "ET", "BT", "P", "SUSP", "INT", "LIVE"].includes(status)) return "live";
  return "unknown";
}

export async function getFixtures(date: string): Promise<Fixture[]> {
  const rows = await request<RawFixture>("/fixtures", { date, timezone: "Europe/Paris" });
  return rows
    .map(row => ({
      id: String(row.fixture.id), home: row.teams.home.name, away: row.teams.away.name,
      competition: row.league.name, kickoff: row.fixture.date, source: "API-Football",
      fetchedAt: new Date().toISOString(),
      status: mapFixtureStatus(row.fixture.status.short)
    }))
    // Keep the live feed actionable: hide completed, postponed and unknown fixtures.
    .filter(fixture => fixture.status === "scheduled" || fixture.status === "live")
    .sort((a, b) => Date.parse(a.kickoff) - Date.parse(b.kickoff));
}

function numeric(value: string | undefined): number | null {
  if (!value || value === "-") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function getFixtureAnalysis(fixtureId: number) {
  const fixtures = await request<RawFixture>("/fixtures", { id: String(fixtureId) });
  const fixture = fixtures[0];
  if (!fixture) throw new ProviderError("INVALID_RESPONSE", "Rencontre introuvable.");
  const league = fixture.league;
  const [homeRows, awayRows] = await Promise.all([
    request<RawTeamStats>("/teams/statistics", { league: String(league.id), season: String(league.season), team: String(fixture.teams.home.id) }),
    request<RawTeamStats>("/teams/statistics", { league: String(league.id), season: String(league.season), team: String(fixture.teams.away.id) })
  ]);
  const homeStats = homeRows[0], awayStats = awayRows[0];
  if (!homeStats || !awayStats) throw new ProviderError("INSUFFICIENT_DATA", "Statistiques d'équipe indisponibles pour cette compétition.");
  const homePlayed = Number(homeStats.fixtures?.played?.home ?? 0);
  const awayPlayed = Number(awayStats.fixtures?.played?.away ?? 0);
  const homeScored = numeric(homeStats.goals?.for?.average?.home);
  const homeConceded = numeric(homeStats.goals?.against?.average?.home);
  const awayScored = numeric(awayStats.goals?.for?.average?.away);
  const awayConceded = numeric(awayStats.goals?.against?.average?.away);
  if ([homeScored, homeConceded, awayScored, awayConceded].some(v => v === null) || !Number.isFinite(homePlayed) || !Number.isFinite(awayPlayed) || homePlayed < 5 || awayPlayed < 5) {
    throw new ProviderError("INSUFFICIENT_DATA", "Moins de cinq matchs ou moyennes domicile/extérieur indisponibles : aucune recommandation.");
  }
  const baseline = 1.35;
  const input = {
    id: String(fixture.fixture.id), home: fixture.teams.home.name, away: fixture.teams.away.name,
    competition: league.name, kickoff: fixture.fixture.date,
    homeAttack: (homeScored as number) / baseline,
    homeDefense: (homeConceded as number) / baseline,
    awayAttack: (awayScored as number) / baseline,
    awayDefense: (awayConceded as number) / baseline,
    dataQuality: Math.min(1, homePlayed / 10, awayPlayed / 10)
  };
  return {
    input,
    evidence: { provider: "API-Football", league: league.name, season: league.season, homeMatches: homePlayed, awayMatches: awayPlayed, averages: { homeScored, homeConceded, awayScored, awayConceded }, fetchedAt: new Date().toISOString() }
  };
}
