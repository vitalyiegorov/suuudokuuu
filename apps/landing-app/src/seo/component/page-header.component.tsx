import { getActiveLocale } from "../../i18n/util/get-active-locale.util.ts";
import { localizePageMetadata } from "../util/localize-page-metadata.util.ts";
import { resolvePageHeadline } from "../util/resolve-page-headline.util.ts";

import { Breadcrumbs } from "./breadcrumbs.component.tsx";
import { UpdatedDate } from "./updated-date.component.tsx";

import type { BreadcrumbInterface } from "../interface/breadcrumb.interface.ts";
import type { PageMetadataInterface } from "../interface/page-metadata.interface.ts";

interface Props {
  readonly metadata: PageMetadataInterface;
  readonly breadcrumbs: readonly BreadcrumbInterface[];
}

export const PageHeader = ({ breadcrumbs, metadata }: Props) => (
  <header className="page-header">
    <Breadcrumbs items={breadcrumbs} />
    <h1>{resolvePageHeadline(localizePageMetadata(metadata, getActiveLocale()))}</h1>
    <UpdatedDate updatedAt={metadata.updatedAt} />
  </header>
);
