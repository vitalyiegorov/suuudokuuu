import { CLIENT_MESSAGES } from '../../constants/client-messages.constant.ts';
import { getActiveLocale } from '../../utils/get-active-locale.util.ts';
import { LocaleProvider } from '../locale-provider/locale-provider.tsx';

import type { ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

export const IslandLocaleProvider = ({ children }: Props) => {
    const locale = getActiveLocale();

    return (
        <LocaleProvider locale={locale} messages={CLIENT_MESSAGES[locale]}>
            {children}
        </LocaleProvider>
    );
};
