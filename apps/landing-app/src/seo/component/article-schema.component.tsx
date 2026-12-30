import { getActiveLocale } from "../../i18n/util/get-active-locale.util.ts";
import { ORGANIZATION_SCHEMA } from "../constant/organization-schema.constant.ts";
import { SCHEMA_CONTEXT } from "../constant/schema-context.constant.ts";
import { buildLocaleUrl } from "../util/build-locale-url.util.ts";
import { buildOgImageUrl } from "../util/build-og-image-url.util.ts";
import { localizePageMetadata } from "../util/localize-page-metadata.util.ts";
import { resolvePageHeadline } from "../util/resolve-page-headline.util.ts";

import { JsonLd } from "./json-ld.component.tsx";

import type { PageMetadataInterface } from "../interface/page-metadata.interface.ts";
import type { SourceInterface } from "../interface/source.interface.ts";

interface Props {
  metadata: PageMetadataInterface;
  author?: { readonly "@type": string; readonly name: string };
  sources?: readonly SourceInterface[];
}

export const ArticleSchema = ({ author = ORGANIZATION_SCHEMA, metadata, sources }: Props) => {
  const locale = getActiveLocale();
  const localizedMetadata = localizePageMetadata(metadata, locale);
  const url = buildLocaleUrl(locale, metadata.path);
  const schema = {
    "@context": SCHEMA_CONTEXT,
    "@type": "Article",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: resolvePageHeadline(localizedMetadata),
    description: localizedMetadata.metaDescription,
    datePublished: metadata.publishedAt,
    dateModified: metadata.updatedAt,
    url,
    image: buildOgImageUrl(metadata),
    inLanguage: locale,
    author,
    publisher: ORGANIZATION_SCHEMA,
    citation: sources?.map(({ url: sourceUrl, work }) => ({
      "@type": "CreativeWork",
      name: work,
      url: sourceUrl,
    })),
  };

  return <JsonLd data={schema} />;
};
