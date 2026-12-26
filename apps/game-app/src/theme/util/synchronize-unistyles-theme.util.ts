import type { UnistylesThemeNameType } from '../type/unistyles-theme-name.type.ts';

interface UnistylesThemeRuntime {
    readonly themeName?: UnistylesThemeNameType;
    readonly setTheme: (themeName: UnistylesThemeNameType) => void;
}

export const synchronizeUnistylesTheme = (runtime: UnistylesThemeRuntime, themeName: UnistylesThemeNameType) => {
    if (runtime.themeName !== themeName) {
        runtime.setTheme(themeName);
    }
};
