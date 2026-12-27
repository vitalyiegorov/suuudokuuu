import type { FieldInterface } from "../interface/field.interface.ts";

export const cloneField = (field: FieldInterface): FieldInterface =>
  field.map((row) => row.map((cell) => ({ ...cell })));
