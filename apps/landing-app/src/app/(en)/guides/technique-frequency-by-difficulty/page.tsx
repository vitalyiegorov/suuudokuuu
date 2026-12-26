import { techniqueFrequencyByDifficultyPageMetadata } from '../../../../rating/metadata/technique-frequency-by-difficulty-page.metadata.ts';
import { TechniqueFrequencyByDifficultyPage } from '../../../../rating/screen/technique-frequency-by-difficulty-page.screen.tsx';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(techniqueFrequencyByDifficultyPageMetadata);

export default TechniqueFrequencyByDifficultyPage;
