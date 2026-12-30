import { Trans } from "@lingui/react/macro";
import Link from "next/link";

import { DEFAULT_LOCALE } from "../../i18n/constant/default-locale.constant.ts";
import { editorialPolicyPageMetadata } from "../../product/metadata/editorial-policy-page.metadata.ts";

import type { SourceInterface } from "../interface/source.interface.ts";

interface Props {
  readonly entries: readonly SourceInterface[];
}

export const Sources = ({ entries }: Props) => (
  <section>
    <h2>
      <Trans>Sources</Trans>
    </h2>
    <p>
      <Trans>
        We checked this page against these sources. Our{" "}
        <Link href={editorialPolicyPageMetadata.path} hrefLang={DEFAULT_LOCALE}>
          editorial policy
        </Link>{" "}
        explains how we work.
      </Trans>
    </p>
    <ul>
      {entries.map(({ publisher, url, work }) => (
        <li key={url}>
          <bdi lang={DEFAULT_LOCALE}>
            <a href={url}>{work}</a>, {publisher}
          </bdi>
        </li>
      ))}
    </ul>
  </section>
);
