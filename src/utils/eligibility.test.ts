import { describe, expect, it } from "vitest";
import { donationOptions } from "../DecisionTree/StepsDefinitions";
import en from "../locales/en.json";
import he from "../locales/he.json";
import {
  isBreastMilkEligible,
  isPrematurityAllowanceEligible,
  rsvEligibility,
} from "./eligibility";

// Weights are entered in grams.
describe("weight eligibility thresholds (grams)", () => {
  it("breast milk: 1500g eligible, 1501g at week 35 not eligible", () => {
    expect(isBreastMilkEligible(35, [1500])).toBe(true);
    expect(isBreastMilkEligible(35, [1501])).toBe(false);
    expect(isBreastMilkEligible(31, [2500])).toBe(true);
  });

  it("prematurity allowance: 1750g eligible, 1751g alone not eligible", () => {
    expect(isPrematurityAllowanceEligible(34, 10, [1750])).toBe(true);
    expect(isPrematurityAllowanceEligible(34, 10, [1751])).toBe(false);
    expect(isPrematurityAllowanceEligible(32, 10, [2500])).toBe(true);
    expect(isPrematurityAllowanceEligible(34, 31, [2500])).toBe(true);
  });
});

// RSV (Beyfortus): all infants eligible in their first season
// (1 Sep - 31 Mar). Born 1.8-31.3 -> hospital before discharge;
// born 1.4-31.7 -> tipat halav shortly before / during the season.
// Second season: only under-2s at increased risk -> check with doctor.
describe("rsvEligibility", () => {
  const d = (y: number, m: number, day: number) => new Date(y, m - 1, day);

  it("born in December, checked in December: first season, hospital", () => {
    const r = rsvEligibility(d(2026, 12, 1), d(2026, 12, 23));
    expect(r.status).toBe("firstSeasonHospital");
    expect(r.seasonStart).toEqual(d(2026, 9, 1));
    expect(r.seasonEnd).toEqual(d(2027, 3, 31));
  });

  it("born 31.3, checked same day: first season, hospital (boundary)", () => {
    expect(rsvEligibility(d(2026, 3, 31), d(2026, 3, 31)).status).toBe(
      "firstSeasonHospital"
    );
  });

  it("born 1.4, checked in April: first season upcoming, tipat halav (boundary)", () => {
    const r = rsvEligibility(d(2026, 4, 1), d(2026, 4, 15));
    expect(r.status).toBe("firstSeasonTipatHalav");
    expect(r.seasonStart).toEqual(d(2026, 9, 1));
    expect(r.seasonEnd).toEqual(d(2027, 3, 31));
  });

  it("born 31.7, checked in August: tipat halav (boundary)", () => {
    expect(rsvEligibility(d(2026, 7, 31), d(2026, 8, 15)).status).toBe(
      "firstSeasonTipatHalav"
    );
  });

  it("born 1.8, checked in August: hospital before discharge (boundary)", () => {
    expect(rsvEligibility(d(2026, 8, 1), d(2026, 8, 15)).status).toBe(
      "firstSeasonHospital"
    );
  });

  it("born in May, checked in November: first season, tipat halav", () => {
    expect(rsvEligibility(d(2026, 5, 10), d(2026, 11, 1)).status).toBe(
      "firstSeasonTipatHalav"
    );
  });

  it("born in January, checked in February: first season, hospital", () => {
    const r = rsvEligibility(d(2027, 1, 15), d(2027, 2, 1));
    expect(r.status).toBe("firstSeasonHospital");
    expect(r.seasonStart).toEqual(d(2026, 9, 1));
    expect(r.seasonEnd).toEqual(d(2027, 3, 31));
  });

  it("last day of first season (31.3) is still first season", () => {
    expect(rsvEligibility(d(2026, 12, 1), d(2027, 3, 31)).status).toBe(
      "firstSeasonHospital"
    );
  });

  it("day after first season ends (1.4): second-season check", () => {
    const r = rsvEligibility(d(2026, 12, 1), d(2027, 4, 1));
    expect(r.status).toBe("secondSeasonCheck");
    expect(r.seasonStart).toEqual(d(2027, 9, 1));
    expect(r.seasonEnd).toEqual(d(2028, 3, 31));
  });

  it("during second season: second-season check, not a definitive no", () => {
    expect(rsvEligibility(d(2026, 5, 10), d(2027, 11, 15)).status).toBe(
      "secondSeasonCheck"
    );
  });

  it("last day of second season (31.3) is still second-season check", () => {
    expect(rsvEligibility(d(2026, 12, 1), d(2028, 3, 31)).status).toBe(
      "secondSeasonCheck"
    );
  });

  it("after second season ends: past second season", () => {
    expect(rsvEligibility(d(2026, 12, 1), d(2028, 4, 1)).status).toBe(
      "pastSecondSeason"
    );
    expect(rsvEligibility(d(2023, 6, 1), d(2026, 12, 23)).status).toBe(
      "pastSecondSeason"
    );
  });

  it("twins use plural messages", () => {
    expect(rsvEligibility(d(2026, 12, 1), d(2026, 12, 23), 2).messageId).toBe(
      "rsvFirstSeasonHospitalPlural"
    );
    expect(rsvEligibility(d(2026, 12, 1), d(2027, 5, 1), 2).messageId).toBe(
      "rsvSecondSeasonCheckPlural"
    );
  });

  it("every messageId exists in both locales", () => {
    const cases = [
      rsvEligibility(d(2026, 12, 1), d(2026, 12, 23)),
      rsvEligibility(d(2026, 5, 1), d(2026, 12, 23)),
      rsvEligibility(d(2026, 12, 1), d(2027, 5, 1)),
      rsvEligibility(d(2026, 12, 1), d(2028, 5, 1)),
    ];
    for (const c of cases) {
      expect(he).toHaveProperty(c.messageId);
      expect(en).toHaveProperty(c.messageId);
    }
  });
});

describe("donation flow wiring", () => {
  it("bank transfer option leads to the bank details step", () => {
    if (donationOptions.type !== "selectionBox") {
      throw new Error("donationOptions should be a selectionBox");
    }
    const bankTransferIndex = donationOptions.boxes.indexOf("bankTransfer");
    expect(bankTransferIndex).toBeGreaterThanOrEqual(0);
    expect(donationOptions.children[bankTransferIndex]?.id).toBe(
      "bankTransferOptionDetails"
    );
  });
});

describe("locales", () => {
  it("he and en have the same keys", () => {
    expect(Object.keys(he).sort()).toEqual(Object.keys(en).sort());
  });
});
