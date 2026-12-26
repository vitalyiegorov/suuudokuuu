import type { CustomThemeIdType } from '../type/theme-id.type.ts';

export const isCustomThemeId = (value: string): value is CustomThemeIdType => value.startsWith('custom-');
