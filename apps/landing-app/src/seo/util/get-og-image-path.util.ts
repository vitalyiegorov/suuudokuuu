import { getOgImageSlug } from './get-og-image-slug.util.ts';

const OG_IMAGE_DIRECTORY = '/og';

export const getOgImagePath = (path: string): string => `${OG_IMAGE_DIRECTORY}/${getOgImageSlug(path)}.png`;
