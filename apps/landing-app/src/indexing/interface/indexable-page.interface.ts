import type { LocaleType } from '../../i18n/type/locale.type.ts';
import type { PageMetadataInterface } from '../../seo/interface/page-metadata.interface.ts';

export interface IndexablePageInterface {
    readonly url: string;
    readonly locale: LocaleType;
    readonly pageMetadata: PageMetadataInterface;
}
