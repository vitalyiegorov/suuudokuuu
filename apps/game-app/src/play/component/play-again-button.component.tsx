import { useLingui } from '@lingui/react/macro';

import { AppLinkButton } from '../../chrome/component/app-link-button.component.tsx';
import { PlayAgainButtonSelectorsEnum } from '../enum/play-again-button-selectors.enum.ts';

import type { PressableProps, StyleProp, ViewStyle } from 'react-native';

interface Props {
    readonly isLoading?: boolean;
    readonly onPress: PressableProps['onPress'];
    readonly style?: StyleProp<ViewStyle>;
}

export const PlayAgainButton = ({ isLoading = false, onPress, style }: Props) => {
    const { t } = useLingui();

    return (
        <AppLinkButton
            onPress={onPress}
            isLoading={isLoading}
            style={style}
            testID={PlayAgainButtonSelectorsEnum.Root}
            text={t`Play again`}
        />
    );
};
