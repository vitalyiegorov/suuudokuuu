import { isNotEmptyString } from '@rnw-community/shared';

import { DEFAULT_LOCALE } from '../../i18n/constant/default-locale.constant.ts';
import { SCHEMA_CONTEXT } from '../constant/schema-context.constant.ts';
import { buildLocaleUrl } from '../util/build-locale-url.util.ts';
import { extractNodeText } from '../util/extract-node-text.util.ts';

import { JsonLd } from './json-ld.component.tsx';

import type { BreadcrumbInterface } from '../interface/breadcrumb.interface.ts';

interface Props {
    readonly items: readonly BreadcrumbInterface[];
}

export const BreadcrumbListSchema = ({ items }: Props) => {
    const itemListElement = items.map(({ label, path }, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: extractNodeText(label),
        ...(isNotEmptyString(path) && { item: buildLocaleUrl(DEFAULT_LOCALE, path) })
    }));
    const schema = { '@context': SCHEMA_CONTEXT, '@type': 'BreadcrumbList', itemListElement };

    return <JsonLd data={schema} />;
};
