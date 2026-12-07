import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import packageJson from '../package.json' with { type: 'json' };
import mcpJson from '../store/chatgpt/mcp.json' with { type: 'json' };
import pluginJson from '../store/chatgpt/plugin.json' with { type: 'json' };

const LONG_DESCRIPTION_LIMIT = 4000;
const DEVELOPER_NAME_LIMIT = 80;
const DEFAULT_PROMPT_LIMIT = 128;
const pluginDirectory = fileURLToPath(new URL('../store/chatgpt/', import.meta.url));
const distDirectory = fileURLToPath(new URL('../store/dist/', import.meta.url));
const zipPath = `${distDirectory}suuudokuuu-chatgpt.zip`;
const { interface: listing, review } = pluginJson.extensions['com.openai'];
const textLimits: readonly (readonly [string, string, number])[] = [
    ['displayName', listing.displayName, 30],
    ['shortDescription', listing.shortDescription, 30],
    ['longDescription', listing.longDescription, LONG_DESCRIPTION_LIMIT],
    ['developerName', listing.developerName, DEVELOPER_NAME_LIMIT],
    ...listing.defaultPrompt.map((prompt): readonly [string, string, number] => ['defaultPrompt', prompt, DEFAULT_PROMPT_LIMIT])
];
const problems = [
    ...(pluginJson.version === packageJson.version
        ? []
        : [`plugin.json version ${pluginJson.version} differs from package.json ${packageJson.version}`]),
    ...textLimits.filter(([, text, limit]) => text.length > limit).map(([field, , limit]) => `${field} is longer than ${limit}`),
    ...[listing.logo, listing.composerIcon]
        .filter(assetPath => !existsSync(new URL(assetPath, `file://${pluginDirectory}`)))
        .map(assetPath => `${assetPath} does not exist`),
    ...Object.entries(mcpJson.mcpServers)
        .filter(([, server]) => server.extensions['com.openai'].auth.type !== 'none')
        .map(([name]) => `mcp.json server ${name} must declare extensions.com.openai.auth.type none`),
    ...(new Set(listing.defaultPrompt).size === listing.defaultPrompt.length ? [] : ['defaultPrompt entries are not unique']),
    ...(listing.defaultPrompt.length > 3 ? ['defaultPrompt has more than 3 entries'] : []),
    ...(review.test_cases.positive.length === 5 ? [] : ['review needs exactly 5 positive test cases']),
    ...(review.test_cases.negative.length === 3 ? [] : ['review needs exactly 3 negative test cases'])
];

if (problems.length > 0) {
    throw new Error(`plugin.json is not ready to submit:\n${problems.join('\n')}`);
}

rmSync(distDirectory, { recursive: true, force: true });
mkdirSync(distDirectory, { recursive: true });
execFileSync('zip', ['-r', '-X', zipPath, '.'], { cwd: pluginDirectory, stdio: 'inherit' });
