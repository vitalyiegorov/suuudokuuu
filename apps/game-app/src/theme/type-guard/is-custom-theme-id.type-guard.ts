import type { CustomThemeIdType } from '../types/theme-id.type.ts';

export const isCustomThemeId = (value: string): value is CustomThemeIdType => value.startsWith('custom-');
