const DAILY_OG_IMAGE_SLUG = 'daily-sudoku';

export const hasSharedOgImage = (path: string): boolean => path.startsWith(`/${DAILY_OG_IMAGE_SLUG}/`);
