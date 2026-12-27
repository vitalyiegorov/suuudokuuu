import { useLingui } from '@lingui/react';
import LucideLogOut from 'lucide-react-native/icons/log-out';

import { i18nIsRightToLeftLocale } from '../../utils/i18n-is-right-to-left-locale.util.ts';

import { ExitIconStyles as styles } from './exit-icon.styles.ts';

interface Props {
    readonly color: string;
}

export const ExitIcon = ({ color }: Props) => {
    const { i18n } = useLingui();

    return <LucideLogOut color={color} {...(i18nIsRightToLeftLocale(i18n.locale) && { style: styles.mirrored })} />;
};
