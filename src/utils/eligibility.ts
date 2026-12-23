import { addYears, set } from "date-fns";

// Baby weight is entered in grams (see BabiesWeightInput), so all
// weight thresholds below are in grams as well.

export const isBreastMilkEligible = (week: number, weights: number[]) =>
  week < 32 || weights.some((w) => w <= 1500);

export const isPrematurityAllowanceEligible = (
  week: number,
  numOfDaysBabyInHospital: number,
  weights: number[]
) =>
  week < 33 ||
  numOfDaysBabyInHospital > 30 ||
  weights.some((w) => w <= 1750);

export const eligibilityReasonForRsv = (
  week: number,
  ageInNovember: { years: number; months: number },
  weights: number[],
  isNextYearNovember: boolean
) => {
  const isBornBeforeWeek33 = week < 33;
  const isAboveAge1AtNovember =
    ageInNovember.years > 1 ||
    (ageInNovember.years === 1 && ageInNovember.months >= 0);

  if (weights.some((w) => w < 1000) && !isAboveAge1AtNovember) {
    return weights.length === 1
      ? isNextYearNovember
        ? "entitledForRsvDueToWeight"
        : "entitledForRsvDueToWeightLastNov"
      : isNextYearNovember
      ? "entitledForRsvDueToWeightPlural"
      : "entitledForRsvDueToWeightPluralLastNov";
  }

  if (isBornBeforeWeek33 && !isAboveAge1AtNovember) {
    return weights.length === 1
      ? isNextYearNovember
        ? "entitledForRsvDueToWeek33"
        : "entitledForRsvDueToWeek33LastNov"
      : isNextYearNovember
      ? "entitledForRsvDueToWeek33Plural"
      : "entitledForRsvDueToWeek33PluralLastNov";
  }

  const isBornBeforeWeek35 = week < 35;
  const isAbove6MonthsAtNovember =
    ageInNovember.years > 0 || ageInNovember.months >= 6;

  if (isBornBeforeWeek35 && !isAbove6MonthsAtNovember) {
    return weights.length === 1
      ? isNextYearNovember
        ? "entitledForRsvDueToWeek35"
        : "entitledForRsvDueToWeek35LastNov"
      : isNextYearNovember
      ? "entitledForRsvDueToWeek35Plural"
      : "entitledForRsvDueToWeek35PluralLastNov";
  }

  return weights.length === 1
    ? isNextYearNovember
      ? "notEntitledForRsvMessage"
      : "notEntitledForRsvMessageLastNov"
    : isNextYearNovember
    ? "notEntitledForRsvMessagePlural"
    : "notEntitledForRsvMessagePluralLastNov";
};

export const getNovemberFirst = (currentDate = new Date()) => {
  // Set the current date to November 1st of the current year
  let november = set(currentDate, { month: 10, date: 1 });

  // If the current date is between November to March -> use last November
  // Else use next year November
  const isBetweenNovemberToMarch =
    currentDate.getMonth() >= 10 || currentDate.getMonth() <= 2;

  if (!isBetweenNovemberToMarch) {
    november = addYears(november, 1);
  }

  return {
    isNextYearNovember: !isBetweenNovemberToMarch,
    novemberDate: november,
  };
};
