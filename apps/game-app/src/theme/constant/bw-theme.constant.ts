import { ColorSchemaEnum } from '@suuudokuuu/progress';

import type { ThemeInterface } from '@suuudokuuu/theme';

export const BWTheme: Record<ColorSchemaEnum, ThemeInterface> = {
    [ColorSchemaEnum.Light]: {
        hasErrorOutline: false,
        colors: {
            background: '#f2f2f2',
            ink: 'rgb(0, 0, 0)',
            inkText: 'rgba(255, 255, 255, 1)',
            overlayLight: 'rgba(0, 0, 0, 0.25)',
            overlayDark: 'rgba(255, 255, 255, 0.5)',
            danger: 'rgba(212, 0, 0, 1)',
            dangerText: 'rgba(255, 255, 255, 1)',
            accent: 'rgba(0,0,255,0.28)',
            text: {
                primary: 'rgba(0, 0, 0, 1)',
                hint: 'rgba(0, 0, 0, 0.62)'
            },
            board: {
                selected: 'rgb(52, 190, 96)',
                selectedText: 'rgba(0, 0, 0, 1)',
                sameValue: 'rgb(160, 228, 180)',
                sameValueText: 'rgba(0, 0, 0, 1)',
                error: 'rgba(255, 0, 0, 1)',
                filled: 'rgb(245, 245, 245)',
                emptyText: 'rgba(0, 0, 0, 0.5)'
            },
            candidate: {
                text: 'rgba(0, 0, 0, 0.62)',
                textSelected: 'rgba(0, 0, 0, 1)',
                fill: 'rgb(255, 255, 255)',
                fillSelected: 'rgb(160, 228, 180)',
                borderSelected: 'rgb(52, 190, 96)'
            },
            numpad: {
                track: 'rgba(0, 0, 0, 0.12)',
                trackFilled: 'rgba(0, 0, 0, 0.72)',
                trackFilledText: 'rgb(255, 255, 255)',
                text: 'rgba(0, 0, 0,1)'
            },
            surface: {
                raised: 'rgb(255, 255, 255)',
                raisedText: 'rgba(0, 0, 0, 1)',
                subtle: 'rgba(0, 0, 0, 0.08)',
                subtleText: 'rgba(0, 0, 0, 1)',
                subtleHint: 'rgba(0, 0, 0, 0.65)',
                group: '#ffffff',
                border: 'rgba(0,0,0,0.15)'
            }
        }
    },
    [ColorSchemaEnum.Dark]: {
        hasErrorOutline: false,
        colors: {
            background: '#010101',
            ink: 'rgb(255, 255, 255)',
            inkText: 'rgba(0, 0, 0, 1)',
            overlayLight: 'rgba(255, 255, 255, 0.25)',
            overlayDark: 'rgba(0, 0, 0, 0.5)',
            danger: 'rgba(237, 0, 0, 1)',
            dangerText: 'rgba(255, 255, 255, 1)',
            accent: 'rgba(128, 138, 255, 0.9)',
            text: {
                primary: 'rgba(255, 255, 255, 1)',
                hint: 'rgba(255, 255, 255, 0.5)'
            },
            board: {
                selected: 'rgb(21, 156, 78)',
                selectedText: 'rgba(255, 255, 255, 1)',
                sameValue: 'rgb(11, 112, 51)',
                sameValueText: 'rgba(255, 255, 255, 1)',
                error: 'rgba(212, 0, 0, 1)',
                filled: 'rgba(255, 255, 255, 0.14)',
                emptyText: 'rgba(255, 255, 255, 0.1)'
            },
            candidate: {
                text: 'rgba(255, 255, 255, 0.68)',
                textSelected: 'rgba(255, 255, 255, 1)',
                fill: 'rgb(0, 0, 0)',
                fillSelected: 'rgb(11, 112, 51)',
                borderSelected: 'rgb(21, 156, 78)'
            },
            numpad: {
                track: 'rgba(255, 255, 255, 0.14)',
                trackFilled: 'rgba(255, 255, 255, 0.72)',
                trackFilledText: 'rgb(0, 0, 0)',
                text: 'rgba(255, 255, 255,1)'
            },
            surface: {
                raised: 'rgb(0, 0, 0)',
                raisedText: 'rgba(255, 255, 255, 1)',
                subtle: 'rgba(255, 255, 255, 0.26)',
                subtleText: 'rgba(255, 255, 255, 1)',
                subtleHint: 'rgba(255, 255, 255, 0.75)',
                group: 'rgba(255, 255, 255, 0.085)',
                border: 'rgba(255, 255, 255, 0.22)'
            }
        }
    }
};
