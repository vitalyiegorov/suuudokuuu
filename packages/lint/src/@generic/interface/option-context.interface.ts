/** The part of an Oxlint rule context that carries options. */
export interface OptionContextInterface {
  readonly options: readonly unknown[];
  readonly settings: unknown;
}
