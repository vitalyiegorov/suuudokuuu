import { isNotEmptyString } from '@rnw-community/shared';

import { SCHEMA_CONTEXT } from '../../constants/schema.constant.ts';
import { DEFAULT_LOCALE } from '../../constants/site.constant.ts';
import { buildLocaleUrl } from '../../utils/build-locale-url.util.ts';
import { extractNodeText } from '../../utils/extract-node-text.util.ts';
import { JsonLd } from '../json-ld/json-ld.tsx';

import type { BreadcrumbInterface } from '../../interfaces/breadcrumb.interface.ts';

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
