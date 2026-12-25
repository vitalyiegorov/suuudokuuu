import { getValueBit } from './get-value-bit.util';

export const hasMaskValue = (mask: number, value: number): boolean => (mask & getValueBit(value)) !== 0;
