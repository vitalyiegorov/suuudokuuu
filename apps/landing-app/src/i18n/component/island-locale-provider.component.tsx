import { CLIENT_MESSAGES } from '../constant/client-messages.constant.ts';
import { getActiveLocale } from '../util/get-active-locale.util.ts';

import { LocaleProvider } from './locale-provider.component.tsx';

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
