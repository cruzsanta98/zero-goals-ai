import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    ok: true,
    app: "ZERO GOALS AI",
    mode: process.env.FOOTBALL_DATA_API_KEY ? "provider-configured" : "demo",
    providerConfigured: Boolean(process.env.FOOTBALL_DATA_API_KEY),
    timestamp: new Date().toISOString()
  });
}
