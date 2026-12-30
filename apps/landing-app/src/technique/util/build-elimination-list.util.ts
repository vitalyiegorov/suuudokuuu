import { msg } from "@lingui/core/macro";

import type { TechniqueExampleCandidateInterface } from "../interface/technique-example-candidate.interface.ts";
import type { I18n } from "@lingui/core";

export const buildEliminationList = (
  i18n: I18n,
  eliminations: readonly TechniqueExampleCandidateInterface[],
): string =>
  eliminations.map(({ label, value }) => i18n._(msg`${value} from ${label}`)).join(i18n._(msg`, `));
