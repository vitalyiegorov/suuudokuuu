import { messages as arabicClientMessages } from '../locales/ar/client/messages.ts';
import { messages as bengaliClientMessages } from '../locales/bn/client/messages.ts';
import { messages as germanClientMessages } from '../locales/de/client/messages.ts';
import { messages as englishClientMessages } from '../locales/en/client/messages.ts';
import { messages as spanishClientMessages } from '../locales/es/client/messages.ts';
import { messages as frenchClientMessages } from '../locales/fr/client/messages.ts';
import { messages as hindiClientMessages } from '../locales/hi/client/messages.ts';
import { messages as indonesianClientMessages } from '../locales/id/client/messages.ts';
import { messages as brazilianPortugueseClientMessages } from '../locales/pt-BR/client/messages.ts';
import { messages as swedishClientMessages } from '../locales/sv/client/messages.ts';
import { messages as ukrainianClientMessages } from '../locales/uk/client/messages.ts';
import { messages as urduClientMessages } from '../locales/ur/client/messages.ts';
import { messages as chineseClientMessages } from '../locales/zh/client/messages.ts';

import type { LocaleType } from '../../seo/types/locale.type.ts';
import type { Messages } from '@lingui/core';

export const CLIENT_MESSAGES: Readonly<Record<LocaleType, Messages>> = {
    en: englishClientMessages,
    ar: arabicClientMessages,
    bn: bengaliClientMessages,
    de: germanClientMessages,
    es: spanishClientMessages,
    fr: frenchClientMessages,
    hi: hindiClientMessages,
    id: indonesianClientMessages,
    'pt-BR': brazilianPortugueseClientMessages,
    sv: swedishClientMessages,
    uk: ukrainianClientMessages,
    ur: urduClientMessages,
    zh: chineseClientMessages
};
