import { NextRequest, NextResponse } from "next/server";
import { getFixtureAnalysis, ProviderError } from "@/lib/providers/api-football";
import { predictMatch } from "@/lib/engine";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("fixtureId") ?? "";
  if (!/^\d+$/.test(raw) || Number(raw) <= 0) {
    return NextResponse.json({ ok: false, code: "INVALID_FIXTURE_ID", message: "Un identifiant de rencontre valide est requis." }, { status: 400 });
  }
  try {
    const { input, evidence } = await getFixtureAnalysis(Number(raw));
    const prediction = predictMatch(input);
    return NextResponse.json({ ok: true, prediction, evidence, disclaimer: "Estimation statistique expérimentale basée sur les moyennes saisonnières domicile/extérieur. Ce n'est pas un conseil de pari." });
  } catch (error) {
    if (error instanceof ProviderError) {
      const status = error.code === "NOT_CONFIGURED" ? 503 : error.code === "RATE_LIMITED" ? 429 : error.code === "INSUFFICIENT_DATA" ? 422 : 502;
      return NextResponse.json({ ok: false, code: error.code, message: error.message }, { status });
    }
    return NextResponse.json({ ok: false, code: "INTERNAL_ERROR", message: "Erreur interne pendant l'analyse." }, { status: 500 });
  }
}
