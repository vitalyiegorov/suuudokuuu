import Link from 'next/link';

import { getActiveLocale } from '../../i18n/util/get-active-locale.util.ts';
import { buildLocalizedPagePath } from '../util/build-localized-page-path.util.ts';
import { localizePageMetadata } from '../util/localize-page-metadata.util.ts';

import type { PageMetadataInterface } from '../interface/page-metadata.interface.ts';

interface Props {
    label: string;
    metadata: Pick<PageMetadataInterface, 'path' | 'title' | 'translations'>;
}

export const PageChainLink = ({ label, metadata }: Props) => (
    <Link className="page-chain__link" href={buildLocalizedPagePath(metadata)}>
        <span className="page-chain__label">{label}</span>
        <span className="page-chain__title">{localizePageMetadata(metadata, getActiveLocale()).title}</span>
    </Link>
);
