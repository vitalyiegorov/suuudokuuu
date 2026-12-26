import Link from 'next/link';

import { buildLocalizedPagePath } from '../../seo/util/build-localized-page-path.util.ts';

import type { PageMetadataInterface } from '../../seo/interface/page-metadata.interface.ts';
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
