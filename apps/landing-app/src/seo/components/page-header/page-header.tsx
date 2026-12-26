import { getActiveLocale } from '../../../i18n/utils/get-active-locale.util.ts';
import { localizePageMetadata } from '../../utils/localize-page-metadata.util.ts';
import { resolvePageHeadline } from '../../utils/resolve-page-headline.util.ts';
import { Breadcrumbs } from '../breadcrumbs/breadcrumbs.tsx';
import { UpdatedDate } from '../updated-date/updated-date.tsx';

import type { BreadcrumbInterface } from '../../interfaces/breadcrumb.interface.ts';
import type { PageMetadataInterface } from '../../interfaces/page-metadata.interface.ts';

interface Props {
    readonly metadata: PageMetadataInterface;
    readonly breadcrumbs: readonly BreadcrumbInterface[];
}

export const PageHeader = ({ breadcrumbs, metadata }: Props) => (
    <>
        <Breadcrumbs items={breadcrumbs} />
        <h1>{resolvePageHeadline(localizePageMetadata(metadata, getActiveLocale()))}</h1>
        <UpdatedDate updatedAt={metadata.updatedAt} />
    </>
);
