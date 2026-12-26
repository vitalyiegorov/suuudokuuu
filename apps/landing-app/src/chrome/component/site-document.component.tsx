import '../../app/global.css';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

import { isNotEmptyString } from '@rnw-community/shared';

import { MicrosoftClarity } from '../../analytics/component/microsoft-clarity.component.tsx';
import { RIGHT_TO_LEFT_LOCALES } from '../../i18n/constant/right-to-left-locales.constant.ts';
import { activateLocale } from '../../i18n/util/activate-locale.util.ts';
import { buildComfortScaleInitScript } from '../util/build-comfort-scale-init-script.util.ts';

import { SiteFooter } from './site-footer.component.tsx';
import { SiteHeader } from './site-header.component.tsx';

import type { LocaleType } from '../../i18n/type/locale.type.ts';
import type { ReactNode } from 'react';

const CLARITY_PROJECT_ID_ENVIRONMENT_VARIABLE = 'NEXT_PUBLIC_CLARITY_PROJECT_ID';

const VERCEL_ENVIRONMENT_VARIABLE = 'VERCEL';

const VERCEL_ENVIRONMENT_NAME_VARIABLE = 'VERCEL_ENV';

const VERCEL_DEPLOYMENT_FLAG = '1';

const VERCEL_PRODUCTION_ENVIRONMENT_NAME = 'production';

interface Props {
    locale: LocaleType;
    children: ReactNode;
}

export const SiteDocument = ({ children, locale }: Props) => {
    activateLocale(locale);
    const comfortScaleInitScript = { __html: buildComfortScaleInitScript() };
    const direction = RIGHT_TO_LEFT_LOCALES.includes(locale) ? 'rtl' : 'ltr';
    const clarityProjectId = process.env[CLARITY_PROJECT_ID_ENVIRONMENT_VARIABLE];
    const isVercelDeployment = process.env[VERCEL_ENVIRONMENT_VARIABLE] === VERCEL_DEPLOYMENT_FLAG;
    const isProductionDeployment = process.env[VERCEL_ENVIRONMENT_NAME_VARIABLE] === VERCEL_PRODUCTION_ENVIRONMENT_NAME;
    const isClarityEnabled = isProductionDeployment && isNotEmptyString(clarityProjectId);

    return (
        <html dir={direction} lang={locale}>
            <body>
                <script dangerouslySetInnerHTML={comfortScaleInitScript} />
                <SiteHeader locale={locale} />
                {children}
                <SiteFooter />
                {isVercelDeployment ? <Analytics /> : null}
                {isProductionDeployment ? <SpeedInsights /> : null}
                {isClarityEnabled ? <MicrosoftClarity projectId={clarityProjectId} /> : null}
            </body>
        </html>
    );
};
