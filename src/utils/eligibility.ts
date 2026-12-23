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

// RSV (Beyfortus / nirsevimab) eligibility, per Israel Ministry of Health
// guidance. Sources:
// - MoH preterm vaccination page: passive RSV vaccine for all preterms and
//   infants, one dose, in their first RSV season; high-risk infants and
//   toddlers are also eligible in their second season.
//   https://me.health.gov.il/parenting/raising-children/infant-and-child-development/prematurity/preterm-infant-vaccination
// - MoH vaccination tadrich, RSV chapter (via Wikirefua): Beyfortus replaced
//   Synagis from the 2025-2026 season and is given to all infants in their
//   first year; second season only for children under 2 at increased risk
//   (preterm with chronic lung disease needing support in the 6 months
//   before the second season, congenital heart disease with specified
//   conditions, cystic fibrosis with specified conditions). Timing: born
//   1.8-31.3 -> in hospital before discharge home; born 1.4-31.7 -> at
//   tipat halav shortly before the season, with routine vaccines; anyone
//   not vaccinated in hospital -> tipat halav shortly before / during the
//   season. Vaccination starts in September and ends at the end of March;
//   no tipat halav vaccination 1.4-31.7.
//   https://www.wikirefua.org.il/w/index.php/תדריך_חיסונים_-_תרכיבים_נגד_נגיף_נשימתי_סינציאלי_-_Respiratory_syncitial_virus_(rsv)_vaccines
//
// Season definition used here (operational, from the tadrich): a season
// runs 1 September to 31 March. Babies born 1.8-31.3 belong to the season
// that is ongoing at their birth (or starts the following September for
// August births, vaccinated in hospital before discharge); babies born
// 1.4-31.7 belong to the season starting the coming September.
// The transitional 2025-2026 cutoff (born 19.2.2025 onward) is not
// hard-coded; it no longer affects current seasons.

export type RsvEligibilityStatus =
  | "firstSeasonHospital"
  | "firstSeasonTipatHalav"
  | "secondSeasonCheck"
  | "pastSecondSeason";

export type RsvEligibility = {
  status: RsvEligibilityStatus;
  messageId: string;
  seasonStart: Date;
  seasonEnd: Date;
};

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

// 1 September of the given year.
const seasonStartOf = (year: number) => new Date(year, 8, 1);
// 31 March following a 1 September season start.
const seasonEndOf = (start: Date) =>
  new Date(start.getFullYear() + 1, 2, 31);

export const rsvEligibility = (
  birthDate: Date,
  today: Date = new Date(),
  numOfBabies = 1
): RsvEligibility => {
  const birth = startOfDay(birthDate);
  const now = startOfDay(today);
  const plural = numOfBabies > 1;

  // Born Jan-Mar: first season started the previous September.
  // Born Apr-Dec: first season starts September of the birth year
  // (April-July births wait for it; August births are vaccinated in
  // hospital before discharge, ahead of the September start).
  const firstSeasonStart = seasonStartOf(
    birth.getMonth() <= 2 ? birth.getFullYear() - 1 : birth.getFullYear()
  );
  const firstSeasonEnd = seasonEndOf(firstSeasonStart);
  const secondSeasonStart = seasonStartOf(firstSeasonStart.getFullYear() + 1);
  const secondSeasonEnd = seasonEndOf(secondSeasonStart);

  if (now <= firstSeasonEnd) {
    // Born 1.4-31.7 -> tipat halav; born 1.8-31.3 -> hospital.
    const bornAprilToJuly = birth.getMonth() >= 3 && birth.getMonth() <= 6;
    return bornAprilToJuly
      ? {
          status: "firstSeasonTipatHalav",
          messageId: plural
            ? "rsvFirstSeasonTipatHalavPlural"
            : "rsvFirstSeasonTipatHalav",
          seasonStart: firstSeasonStart,
          seasonEnd: firstSeasonEnd,
        }
      : {
          status: "firstSeasonHospital",
          messageId: plural
            ? "rsvFirstSeasonHospitalPlural"
            : "rsvFirstSeasonHospital",
          seasonStart: firstSeasonStart,
          seasonEnd: firstSeasonEnd,
        };
  }

  if (now <= secondSeasonEnd) {
    return {
      status: "secondSeasonCheck",
      messageId: plural
        ? "rsvSecondSeasonCheckPlural"
        : "rsvSecondSeasonCheck",
      seasonStart: secondSeasonStart,
      seasonEnd: secondSeasonEnd,
    };
  }

  return {
    status: "pastSecondSeason",
    messageId: plural ? "rsvPastSecondSeasonPlural" : "rsvPastSecondSeason",
    seasonStart: secondSeasonStart,
    seasonEnd: secondSeasonEnd,
  };
};
