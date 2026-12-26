import { isNotEmptyString } from '@rnw-community/shared';

import { SCHEMA_CONTEXT } from '../../constants/schema.constant';
import { DEFAULT_LOCALE } from '../../constants/site.constant';
import { buildLocaleUrl } from '../../utils/build-locale-url.util';
import { extractNodeText } from '../../utils/extract-node-text.util';
import { JsonLd } from '../json-ld/json-ld';

import type { BreadcrumbInterface } from '../../interfaces/breadcrumb.interface';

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
