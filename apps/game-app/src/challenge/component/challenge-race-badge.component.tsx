import { isDefined } from "@rnw-community/shared";

import { ChallengeRaceBadgeSelectorsEnum } from "../enum/challenge-race-badge-selectors.enum.ts";

import { TechniqueBadge } from "./technique-badge.component.tsx";

import type { ChallengeTechniqueEventInterface } from "../interface/challenge-technique-event.interface.ts";

interface Props {
  readonly events: ChallengeTechniqueEventInterface[];
  readonly elapsedTime: number;
}

export const ChallengeRaceBadge = ({ events, elapsedTime }: Props) => {
  const passedEvents = events.filter((event) => event.cumulativeTime < elapsedTime);
  const latestEvent = passedEvents.at(-1);

  if (!isDefined(latestEvent)) {
    return null;
  }

  const techniqueCount = passedEvents.filter(
    (event) => event.technique === latestEvent.technique,
  ).length;

  return (
    <TechniqueBadge
      detail={`×${techniqueCount}`}
      key={`${latestEvent.technique}-${techniqueCount}`}
      technique={latestEvent.technique}
      testID={ChallengeRaceBadgeSelectorsEnum.Root}
    />
  );
};
