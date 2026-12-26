import * as Schema from 'effect/Schema';

export const CustomThemeIdSchema = Schema.TemplateLiteral(['custom-', Schema.String]);
