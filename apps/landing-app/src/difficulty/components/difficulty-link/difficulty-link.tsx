import Link from 'next/link';

import { getActiveLocale } from '../../../i18n/utils/get-active-locale.util';
import { buildLocalizedPagePath } from '../../../seo/utils/build-localized-page-path.util';
import { localizePageMetadata } from '../../../seo/utils/localize-page-metadata.util';

import type { PageMetadataInterface } from '../../../seo/interfaces/page-metadata.interface';
import type { ReactNode } from 'react';

interface Props {
    readonly children?: ReactNode;
    readonly metadata: Pick<PageMetadataInterface, 'path' | 'title' | 'translations'>;
}

export const DifficultyLink = ({ children, metadata }: Props) => (
    <li>
        <Link href={buildLocalizedPagePath(metadata)}>
            {children}
            {localizePageMetadata(metadata, getActiveLocale()).title}
        </Link>
    </li>
);
