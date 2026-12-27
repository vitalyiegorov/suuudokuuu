import * as Schema from "effect/Schema";

import { utcDateTimeSchema } from "./utc-date-time.schema.ts";

const BranchPattern = /^[A-Za-z0-9][\w./-]*$/u;
const MaximumBranchLength = 255;
const BundleVersionPattern = /^[1-9]\d{0,3}(?:\.[1-9]\d?){0,2}$/u;
const CommitShaPattern = /^[a-f0-9]{40}$/u;
const VersionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/u;
const WorkflowUrlPattern =
  /^https:\/\/github\.com\/vitalyiegorov\/suuudokuuu\/actions\/runs\/[1-9]\d*$/u;

export const releaseMetadataSchema = Schema.Struct({
  branch: Schema.String.check(
    Schema.isMaxLength(MaximumBranchLength),
    Schema.isPattern(BranchPattern),
  ),
  bundleVersion: Schema.String.check(Schema.isPattern(BundleVersionPattern)),
  builtAt: utcDateTimeSchema,
  commitSha: Schema.String.check(Schema.isPattern(CommitShaPattern)),
  version: Schema.String.check(Schema.isPattern(VersionPattern)),
  workflowUrl: Schema.String.check(Schema.isPattern(WorkflowUrlPattern)),
});
