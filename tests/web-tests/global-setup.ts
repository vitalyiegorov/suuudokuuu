import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { landingOutDirectory, webAppDistDirectory } from './src/constants/served-build-directories.constant.ts';

export default function globalSetup() {
    const webAppDistEntryPoint = join(webAppDistDirectory, 'index.html');
    const landingOutEntryPoint = join(landingOutDirectory, 'index.html');

    if (!existsSync(webAppDistEntryPoint)) {
        throw new Error(
            `Missing ${webAppDistEntryPoint}. Run "bunx --no-install turbo run export:web --filter=@suuudokuuu/game-app" before running the web E2E suite.`
        );
    }

    if (!existsSync(landingOutEntryPoint)) {
        throw new Error(
            `Missing ${landingOutEntryPoint}. Run "bunx --no-install turbo run build --filter=@suuudokuuu/landing-app" before running the web E2E suite.`
        );
    }
}
