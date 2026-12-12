import { describe, expect, it } from "vitest";
import { mapFixtureStatus } from "./api-football";

describe("API-Football fixture status mapping", () => {
  it("recognizes scheduled and finished matches", () => {
    expect(mapFixtureStatus("NS")).toBe("scheduled");
    expect(mapFixtureStatus("FT")).toBe("finished");
    expect(mapFixtureStatus("AET")).toBe("finished");
  });

  it("recognizes live matches instead of marking them postponed", () => {
    expect(mapFixtureStatus("1H")).toBe("live");
    expect(mapFixtureStatus("HT")).toBe("live");
    expect(mapFixtureStatus("2H")).toBe("live");
  });

  it("recognizes postponed matches and preserves unknown states", () => {
    expect(mapFixtureStatus("PST")).toBe("postponed");
    expect(mapFixtureStatus("CANC")).toBe("postponed");
    expect(mapFixtureStatus("XYZ")).toBe("unknown");
  });
});
