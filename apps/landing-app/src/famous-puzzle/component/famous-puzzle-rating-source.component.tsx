import { Trans } from "@lingui/react/macro";

interface Props {
  url: string;
}

export const FamousPuzzleRatingSource = ({ url }: Props) => (
  <Trans>
    Rating source: <a href={url}>Sudoku Players’ Forum</a>.
  </Trans>
);
