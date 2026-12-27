import { useLingui } from '@lingui/react/macro';
import { validateCustomThemeColors } from '@suuudokuuu/theme';

import { useThemeTokenLabels } from '../hook/use-theme-token-labels.hook.ts';

import { ThemeEditorWarning } from './theme-editor-warning.component.tsx';

import type { ThemeInterface } from '@suuudokuuu/theme';

interface Props {
    readonly colors: ThemeInterface['colors'];
}

export const ThemeEditorContrastWarnings = ({ colors }: Props) => {
    const { t } = useLingui();
    const { getTokenLabel } = useThemeTokenLabels();

    return validateCustomThemeColors(colors).map(issue => {
        const foregroundLabel = getTokenLabel(issue.foregroundKey);
        const backgroundLabel = getTokenLabel(issue.backgroundKey);
        const contrastRatioText = issue.contrastRatio.toFixed(1);
        const { minimumRatio } = issue;

        return (
            <ThemeEditorWarning key={`${issue.foregroundKey}-${issue.backgroundKey}`}>
                {t`${foregroundLabel} on ${backgroundLabel}: ${contrastRatioText} — minimum ${minimumRatio}`}
            </ThemeEditorWarning>
        );
    });
};
