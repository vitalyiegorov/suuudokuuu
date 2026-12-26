import { SITE_ORIGIN } from '../../@generic/constant/site-origin.constant.ts';

import { getOgImagePath } from './get-og-image-path.util.ts';

import type { PageMetadataInterface } from '../interface/page-metadata.interface.ts';

export const buildOgImageUrl = ({ path }: Pick<PageMetadataInterface, 'path'>): string => `${SITE_ORIGIN}${getOgImagePath(path)}`;
