import Link from 'next/link';

import { getActiveLocale } from '../../i18n/util/get-active-locale.util.ts';
import { buildLocalizedPagePath } from '../../seo/util/build-localized-page-path.util.ts';
import { localizePageMetadata } from '../../seo/util/localize-page-metadata.util.ts';

import type { PageMetadataInterface } from '../../seo/interface/page-metadata.interface.ts';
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
