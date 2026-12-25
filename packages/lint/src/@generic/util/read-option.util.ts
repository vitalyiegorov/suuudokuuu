import type { OptionContextInterface } from "../interface/option-context.interface.ts";

function readKey(source: unknown, key: string): unknown {
  return typeof source === "object" && source !== null ? Reflect.get(source, key) : undefined;
}

/** The rule's own `options[0]` value first, then the shared `settings.architecture` value. */
export function readOption(context: OptionContextInterface, key: string): readonly unknown[] {
  return [
    readKey(context.options[0], key),
    readKey(readKey(context.settings, "architecture"), key),
  ];
}
