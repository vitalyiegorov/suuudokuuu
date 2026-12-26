import { useWindowDimensions } from 'react-native';

import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { fontSizeMultipliers } from '../../settings/constant/font-size-multipliers.constant.ts';
import { DigitButtonStyles } from '../styles/digit-button.styles.ts';

export const useDigitTextStyle = () => {
    const { fontScale } = useWindowDimensions();
    const { fontSize } = useSettings();

    return DigitButtonStyles.digitText(fontSizeMultipliers[fontSize], fontScale);
};
