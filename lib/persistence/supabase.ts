import type { Fixture } from "@/lib/providers/types";

export async function saveFixtures(fixtures: Fixture[]) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return { saved: false, reason: "SUPABASE_NOT_CONFIGURED" as const };
  if (!fixtures.length) return { saved: true, count: 0 };
  const rows = fixtures.map(fixture => ({
    id: fixture.id,
    competition: fixture.competition,
    home_team: fixture.home,
    away_team: fixture.away,
    kickoff: fixture.kickoff,
    source: fixture.source,
    fetched_at: fixture.fetchedAt
  }));
  const response = await fetch(`${url.replace(/\/$/, "")}/rest/v1/matches?on_conflict=id`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal"
    },
    body: JSON.stringify(rows),
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`Supabase upsert failed with HTTP ${response.status}`);
  return { saved: true, count: rows.length };
}
