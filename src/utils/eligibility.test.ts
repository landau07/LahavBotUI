import { describe, expect, it } from "vitest";
import { donationOptions } from "../DecisionTree/StepsDefinitions";
import en from "../locales/en.json";
import he from "../locales/he.json";
import {
  eligibilityReasonForRsv,
  getNovemberFirst,
  isBreastMilkEligible,
  isPrematurityAllowanceEligible,
} from "./eligibility";

// Weights are entered in grams.
describe("weight eligibility thresholds (grams)", () => {
  it("RSV: 900g baby is eligible by weight regardless of week", () => {
    expect(
      eligibilityReasonForRsv(36, { years: 0, months: 8 }, [900], true)
    ).toBe("entitledForRsvDueToWeight");
  });

  it("RSV: 1000g is not under the weight threshold", () => {
    expect(
      eligibilityReasonForRsv(36, { years: 0, months: 8 }, [1000], true)
    ).toBe("notEntitledForRsvMessage");
  });

  it("RSV: twins, one under 1000g, use the plural message", () => {
    expect(
      eligibilityReasonForRsv(36, { years: 0, months: 8 }, [900, 2000], true)
    ).toBe("entitledForRsvDueToWeightPlural");
  });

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

describe("getNovemberFirst", () => {
  it("in April, returns next November (following year)", () => {
    const { novemberDate, isNextYearNovember } = getNovemberFirst(
      new Date(2026, 3, 15)
    );
    expect(isNextYearNovember).toBe(true);
    expect(novemberDate.getFullYear()).toBe(2027);
    expect(novemberDate.getMonth()).toBe(10);
    expect(novemberDate.getDate()).toBe(1);
  });

  it("in December, returns last November (same year)", () => {
    const { novemberDate, isNextYearNovember } = getNovemberFirst(
      new Date(2026, 11, 15)
    );
    expect(isNextYearNovember).toBe(false);
    expect(novemberDate.getFullYear()).toBe(2026);
    expect(novemberDate.getMonth()).toBe(10);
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
