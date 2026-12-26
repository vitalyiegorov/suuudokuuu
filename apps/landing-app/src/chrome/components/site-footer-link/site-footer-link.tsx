import Link from 'next/link';

import { buildLocalizedPagePath } from '../../../seo/utils/build-localized-page-path.util';

import type { PageMetadataInterface } from '../../../seo/interfaces/page-metadata.interface';
import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
    readonly page: Pick<PageMetadataInterface, 'path' | 'translations'>;
}

export const SiteFooterLink = ({ children, page }: Props) => (
    <Link prefetch={false} href={buildLocalizedPagePath(page)}>
        {children}
    </Link>
);
