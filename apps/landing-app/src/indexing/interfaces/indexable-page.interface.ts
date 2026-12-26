import type { PageMetadataInterface } from '../../seo/interfaces/page-metadata.interface.ts';
import type { LocaleType } from '../../seo/types/locale.type.ts';

export interface IndexablePageInterface {
    readonly url: string;
    readonly locale: LocaleType;
    readonly pageMetadata: PageMetadataInterface;
}
