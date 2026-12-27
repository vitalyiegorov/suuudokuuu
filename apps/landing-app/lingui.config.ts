import { defineConfig } from '@lingui/cli';
import { formatter } from '@lingui/format-po';

import { DEFAULT_LOCALE } from './src/i18n/constant/default-locale.constant.ts';
import { SUPPORTED_LOCALES } from './src/i18n/constant/supported-locales.constant.ts';

const CLIENT_MESSAGE_SOURCES = [
    '<rootDir>/src/difficulty/component/difficulty-live-board.component.tsx',
    '<rootDir>/src/technique/util/build-field-labels.util.ts'
];

export default defineConfig({
    sourceLocale: DEFAULT_LOCALE,
    locales: [...SUPPORTED_LOCALES],
    format: formatter({ lineNumbers: false }),
    catalogs: [
        {
            path: '<rootDir>/src/i18n/locales/{locale}/messages',
            include: ['<rootDir>/src'],
            exclude: CLIENT_MESSAGE_SOURCES
        },
        {
            path: '<rootDir>/src/i18n/locales/{locale}/client/messages',
            include: CLIENT_MESSAGE_SOURCES
        }
    ]
});
