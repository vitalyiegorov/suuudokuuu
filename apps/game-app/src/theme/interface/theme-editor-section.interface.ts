import type { ThemeEditorTokenInterface } from './theme-editor-token.interface.ts';

export interface ThemeEditorSectionInterface {
    readonly key: string;
    readonly tokens: readonly ThemeEditorTokenInterface[];
}
