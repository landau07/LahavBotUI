import { useEffect } from "react";
import { Check, HelpCircle, X } from "react-feather";
import { FormattedMessage, useIntl } from "react-intl";
import {
  babiesWeightStep,
  birthDateStep,
} from "../DecisionTree/StepsDefinitions";
import { useCurrentStep } from "../DecisionTree/useCurrentStep";
import { useDecisionTree } from "../DecisionTree/useDecisionTree";
import { rsvEligibility } from "../utils/eligibility";
import { stringToDate } from "../utils/dateUtils";

export function RsvCalculationResult() {
  const intl = useIntl();
  const step = useCurrentStep();

  const { getStepResult, setNextStep, lastStep } = useDecisionTree();

  const birthDate = stringToDate(getStepResult(birthDateStep.id)!.value)!;
  const numOfBabies = getStepResult(babiesWeightStep.id)!.value.split(
    " , "
  ).length;

  const { status, messageId } = rsvEligibility(
    birthDate,
    new Date(),
    numOfBabies
  );

  useEffect(() => {
    step.result = {
      value:
        status === "pastSecondSeason"
          ? "NotEligible"
          : status === "secondSeasonCheck"
          ? "CheckEligibility"
          : "Eligible",
      localized: intl.formatMessage({ id: messageId }),
    };
    // We want to render next step with the updated stepResult
    if (lastStep === step) {
      setNextStep(step);
    }
  }, [intl, lastStep, messageId, setNextStep, status, step]);

  const msg = intl.formatMessage({ id: messageId });
  return (
    <>
      <div className="flex flex-col gap-3">
        <h3 className="text-xl underline ">
          <FormattedMessage id="eligibilityForRsvVaccine" />
        </h3>
        <div className="flex gap-2">
          {status === "pastSecondSeason" ? (
            <X className="shrink-0 text-red-600" />
          ) : status === "secondSeasonCheck" ? (
            <HelpCircle className="shrink-0 text-amber-600" />
          ) : (
            <Check className="shrink-0 text-green-600" />
          )}
          {msg}
        </div>
      </div>
    </>
  );
}
