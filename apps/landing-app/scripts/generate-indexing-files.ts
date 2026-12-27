import { readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

import { isDefined, isNotEmptyString } from '@rnw-community/shared';

import { INDEXNOW_KEY_ENVIRONMENT_VARIABLE } from '../src/indexing/constant/indexnow-key-environment-variable.constant.ts';
import { buildIndexNowKeyFileName } from '../src/indexing/util/build-index-now-key-file-name.util.ts';
import { buildLlmsTxt } from '../src/indexing/util/build-llms-txt.util.ts';
import { resolveIndexNowKey } from '../src/indexing/util/resolve-index-now-key.util.ts';

import { createPublicDirectory } from './utils/create-public-directory.util.ts';
import { writePublicArtifact } from './utils/write-public-artifact.util.ts';

const LLMS_FILE_NAME = 'llms.txt';

const PUBLIC_DIRECTORY = createPublicDirectory();

const removeStaleRootTextFiles = (keptFileNames: string[]): void => {
    readdirSync(PUBLIC_DIRECTORY)
        .filter(fileName => fileName.endsWith('.txt') && !keptFileNames.includes(fileName))
        .forEach(fileName => {
            rmSync(join(PUBLIC_DIRECTORY, fileName));
            console.log(`Removed stale public/${fileName}`);
        });
};

const indexNowKey = resolveIndexNowKey();
const keyFileName = isNotEmptyString(indexNowKey) ? buildIndexNowKeyFileName(indexNowKey) : undefined;

removeStaleRootTextFiles([LLMS_FILE_NAME, ...(isDefined(keyFileName) ? [keyFileName] : [])]);

writePublicArtifact(PUBLIC_DIRECTORY, LLMS_FILE_NAME, buildLlmsTxt());
console.log(`Wrote public/${LLMS_FILE_NAME}`);

if (isDefined(keyFileName)) {
    writePublicArtifact(PUBLIC_DIRECTORY, keyFileName, indexNowKey);
    console.log(`Wrote public/${keyFileName} (IndexNow key file, exact plaintext, no trailing newline)`);
} else {
    console.log(
        `${INDEXNOW_KEY_ENVIRONMENT_VARIABLE} is not set, skipping the IndexNow key file. This is expected for forks, contributors and preview builds; see apps/landing-app/docs/indexing.md.`
    );
}
