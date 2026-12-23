import { useEffect } from "react";
import { Check, X } from "react-feather";
import { FormattedMessage, useIntl } from "react-intl";
import {
  babiesWeightStep,
  birthDateStep,
  bornWeekAndDayStep,
} from "../DecisionTree/StepsDefinitions";
import { useCurrentStep } from "../DecisionTree/useCurrentStep";
import { useDecisionTree } from "../DecisionTree/useDecisionTree";
import {
  eligibilityReasonForRsv,
  getNovemberFirst,
} from "../utils/eligibility";
import {
  calculateAgeAtDate,
  formatAge,
  stringToDate,
} from "../utils/dateUtils";

export function RsvCalculationResult() {
  const intl = useIntl();
  const step = useCurrentStep();

  const { getStepResult, setNextStep, lastStep } = useDecisionTree();
  const weekAndDayString = getStepResult(bornWeekAndDayStep.id)?.value;
  const week: number = parseInt(weekAndDayString?.split(" + ")[0] ?? "-1");

  const birthDate = stringToDate(getStepResult(birthDateStep.id)!.value)!;
  const { novemberDate, isNextYearNovember } = getNovemberFirst();
  const ageInNovember = calculateAgeAtDate(birthDate, novemberDate);

  const babiesWeight = getStepResult(babiesWeightStep.id)!
    .value.split(" , ")
    .map((weightStr) => parseFloat(weightStr));

  const reason = eligibilityReasonForRsv(
    week,
    ageInNovember,
    babiesWeight,
    isNextYearNovember
  );

  useEffect(() => {
    step.result = {
      value: reason.startsWith("notEntitledForRsvMessage")
        ? "NotEligible"
        : "Eligible",
      localized: intl.formatMessage({ id: reason }),
    };
    // We want to render next step with the updated stepResult
    if (lastStep === step) {
      setNextStep(step);
    }
  }, [intl, lastStep, reason, setNextStep, step]);

  const msg = intl.formatMessage(
    {
      id: reason,
    },
    {
      week: `${week}`,
      weight: babiesWeight.filter((w) => w < 1000).join(", "),
      age: formatAge(ageInNovember.years, ageInNovember.months, intl),
    }
  );
  return (
    <>
      <div className="flex flex-col gap-3">
        <h3 className="text-xl underline ">
          <FormattedMessage id="eligibilityForRsvVaccine" />
        </h3>
        <div className="flex gap-2">
          {reason.startsWith("notEntitledForRsvMessage") ? (
            <X className="text-red-600" />
          ) : (
            <Check className="text-green-600" />
          )}
          {msg}
        </div>
      </div>
    </>
  );
}
