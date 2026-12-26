import { SITE_ORIGIN } from '../constants/site.constant.ts';

import { getOgImagePath } from './get-og-image-path.util.ts';

import type { PageMetadataInterface } from '../interfaces/page-metadata.interface.ts';

export const buildOgImageUrl = ({ path }: Pick<PageMetadataInterface, 'path'>): string => `${SITE_ORIGIN}${getOgImagePath(path)}`;
