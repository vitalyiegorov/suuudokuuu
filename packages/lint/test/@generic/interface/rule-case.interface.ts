import type { Context } from "@oxlint/plugins";

export interface RuleCaseInterface {
  readonly code: string;
  readonly filename: string;
  readonly settings?: Context["settings"];
  readonly options?: Context["options"];
}
