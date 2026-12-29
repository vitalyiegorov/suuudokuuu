import type { OnEventFn } from "@rnw-community/shared";

export interface FieldCellRefInterface {
  readonly triggerMistake: OnEventFn<void>;
  readonly triggerSuccess: OnEventFn<void>;
}
