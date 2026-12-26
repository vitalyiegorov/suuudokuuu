import { isDefined } from '@rnw-community/shared';

import { getActiveLocale } from '../../../i18n/utils/get-active-locale.util';
import { localizePageMetadata } from '../../utils/localize-page-metadata.util';
import { resolvePageHeadline } from '../../utils/resolve-page-headline.util';
import { Breadcrumbs } from '../breadcrumbs/breadcrumbs';
import { UpdatedDate } from '../updated-date/updated-date';

import type { BreadcrumbInterface } from '../../interfaces/breadcrumb.interface';
import type { PageMetadataInterface } from '../../interfaces/page-metadata.interface';

interface Props {
    readonly metadata: PageMetadataInterface;
    readonly breadcrumbs?: readonly BreadcrumbInterface[];
}

export const PageHeader = ({ breadcrumbs, metadata }: Props) => (
    <>
        {isDefined(breadcrumbs) && <Breadcrumbs items={breadcrumbs} />}
        <h1>{resolvePageHeadline(localizePageMetadata(metadata, getActiveLocale()))}</h1>
        <UpdatedDate updatedAt={metadata.updatedAt} />
    </>
);
