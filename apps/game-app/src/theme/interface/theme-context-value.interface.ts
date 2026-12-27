import type { OnEventFn } from '@rnw-community/shared';
import type { ColorSchemaEnum, SettingsType } from '@suuudokuuu/progress';
import type { ThemeInterface } from '@suuudokuuu/theme';

export interface ThemeContextValueInterface {
    readonly changeTheme: OnEventFn<SettingsType['theme']>;
    readonly colorScheme: ColorSchemaEnum;
    readonly theme: ThemeInterface;
}
