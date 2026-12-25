import type { OptionContextInterface } from "../interface/option-context.interface.ts";
import { readOption } from "./read-option.util.ts";

function isStringList(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

/**
 * Resolves one list option: the rule's own `options[0]` wins, then `settings.architecture`, then the fallback.
 * A value of the wrong shape counts as unset.
 */
export function resolveOption<Fallback>(
  context: OptionContextInterface,
  key: string,
  fallback: Fallback,
): readonly string[] | Fallback {
  return readOption(context, key).find((value) => isStringList(value)) ?? fallback;
}
