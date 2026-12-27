import { TECHNIQUE_NAMES } from '@suuudokuuu/techniques';

import { remotePairPageMetadata } from '../metadata/remote-pair-page.metadata.ts';
import { skyscraperPageMetadata } from '../metadata/skyscraper-page.metadata.ts';
import { turbotFishPageMetadata } from '../metadata/turbot-fish-page.metadata.ts';
import { twoStringKitePageMetadata } from '../metadata/two-string-kite-page.metadata.ts';

import { TECHNIQUE_PAGE_LADDER } from './technique-page-ladder.constant.ts';
import { TECHNIQUE_PAGE_PATHS } from './technique-page-paths.constant.ts';

export const TECHNIQUE_INDEX_ITEMS = [
    ...TECHNIQUE_PAGE_LADDER.map(technique => ({
        path: TECHNIQUE_PAGE_PATHS[technique],
        title: TECHNIQUE_NAMES[technique]
    })),
    turbotFishPageMetadata,
    skyscraperPageMetadata,
    twoStringKitePageMetadata,
    remotePairPageMetadata
];
