import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import * as Schema from 'effect/Schema';

import { getErrorMessage, isNotEmptyString } from '@rnw-community/shared';

import { generateLocalizedStoreReleaseNotes, localeStoreFolders, writeReleaseNotesFile } from './shared/localized-release-notes.ts';

import type { LocaleStoreFolder } from './shared/localized-release-notes.ts';

const scriptDirectory = import.meta.dirname;
const appDirectory = dirname(scriptDirectory);
const repositoryRootDirectory = dirname(dirname(appDirectory));
const metadataDirectory = join(appDirectory, 'fastlane', 'metadata');
const releaseNotesStatePath = join(metadataDirectory, 'release-notes-state.json');

const iosReleaseNotesCharacterLimit = 4000;
const androidChangelogCharacterLimit = 500;

const userFacingCommitTypes = new Set(['feat', 'fix', 'perf', 'i18n']);
const userFacingCommitScopes = new Set(['app', 'game-app', 'theme', 'ui']);

const nonShippingPathspecs = [
    ':(exclude).agents',
    ':(exclude).claude',
    ':(exclude).github',
    ':(exclude)docs',
    ':(exclude)tests',
    ':(exclude)*/fastlane/*',
    ':(exclude)*/scripts/*',
    ':(exclude)packages/test-kit',
    ':(exclude)*.md'
];

const conventionalCommitPattern = /^(?<type>[a-z]+)(?:\((?<scope>[a-z0-9,-]+)\))?(?<breaking>!)?:\s*(?<subject>\S.*)$/iu;

function runGit(args: string[]): string {
    return execFileSync('git', args, { cwd: repositoryRootDirectory, encoding: 'utf8' }).trim();
}

function getLatestTag(): string {
    return runGit(['describe', '--tags', '--abbrev=0']);
}

function getHeadCommit(): string {
    return runGit(['rev-parse', 'HEAD']);
}

function getTagCommit(tag: string): string {
    return runGit(['rev-list', '-n1', tag]);
}

const appPackageJsonSchema = Schema.fromJsonString(Schema.Struct({ version: Schema.NonEmptyString }));

function readAppVersion(): string {
    const appPackageJsonPath = join(appDirectory, 'package.json');

    return Schema.decodeSync(appPackageJsonSchema)(readFileSync(appPackageJsonPath, 'utf8')).version;
}

function getPreviousTag(latestTag: string): string | undefined {
    const sortedTags = runGit(['tag', '--list', 'v*', '--sort=-v:refname'])
        .split('\n')
        .filter(tag => tag.length > 0);
    const latestTagIndex = sortedTags.indexOf(latestTag);
    const hasPreviousTag = latestTagIndex !== -1 && latestTagIndex + 1 < sortedTags.length;

    return hasPreviousTag ? sortedTags[latestTagIndex + 1] : undefined;
}

function getCommitSubjects(baseRef: string | undefined, headRef: string): string[] {
    const range = baseRef === undefined ? headRef : `${baseRef}..${headRef}`;
    const log = runGit(['log', range, '--pretty=%s', '--', '.', ...nonShippingPathspecs]);

    return log.length === 0 ? [] : log.split('\n');
}

interface ConventionalCommitGroups {
    type: string;
    scope: string | undefined;
    subject: string;
}

function isUserFacingCommit(commitGroups: ConventionalCommitGroups): boolean {
    const { type, scope } = commitGroups;
    const hasUserFacingType = userFacingCommitTypes.has(type.toLowerCase());

    if (!hasUserFacingType) {
        return false;
    }

    if (scope === undefined) {
        return true;
    }

    const scopeSegments = scope.toLowerCase().split(',');

    return scopeSegments.every(scopeSegment => userFacingCommitScopes.has(scopeSegment));
}

function toSentenceCase(text: string): string {
    const trimmedText = text.trim();

    return trimmedText.length === 0 ? trimmedText : trimmedText.charAt(0).toUpperCase() + trimmedText.slice(1);
}

function getReleaseNoteBullets(commitSubjects: string[]): string[] {
    const seenNormalizedBullets = new Set<string>();
    const bullets: string[] = [];

    commitSubjects.forEach(commitSubject => {
        const commitMatch = conventionalCommitPattern.exec(commitSubject);

        if (commitMatch === null || commitMatch.groups === undefined) {
            return;
        }

        const commitGroups: ConventionalCommitGroups = {
            type: commitMatch.groups['type'] ?? '',
            scope: commitMatch.groups['scope'],
            subject: commitMatch.groups['subject'] ?? ''
        };

        if (!isUserFacingCommit(commitGroups)) {
            return;
        }

        const bullet = toSentenceCase(commitGroups.subject);
        const normalizedBullet = bullet.toLowerCase();

        if (bullet.length > 0 && !seenNormalizedBullets.has(normalizedBullet)) {
            seenNormalizedBullets.add(normalizedBullet);
            bullets.push(bullet);
        }
    });

    return bullets;
}

function renderReleaseNotes(bullets: string[]): string {
    if (bullets.length === 0) {
        return "What's new:\n- Stability and quality improvements.";
    }

    const bulletLines = bullets.map(bullet => `- ${bullet}`);

    return ["What's new:", ...bulletLines].join('\n');
}

function trimToCharacterLimit(text: string, characterLimit: number): string {
    return text.length <= characterLimit ? text : text.slice(0, characterLimit);
}

function trimToLineBoundary(text: string, characterLimit: number): string {
    if (text.length <= characterLimit) {
        return text;
    }

    const truncatedText = text.slice(0, characterLimit);
    const lastLineBreakIndex = truncatedText.lastIndexOf('\n');
    const boundaryIndex = lastLineBreakIndex > 0 ? lastLineBreakIndex : characterLimit;

    return truncatedText.slice(0, boundaryIndex).trimEnd();
}

function hasPublishedIosLocale(folder: LocaleStoreFolder): folder is LocaleStoreFolder & { iosLocale: string } {
    return folder.iosLocale !== undefined && folder.iosLocale !== 'en-US';
}

function reportStaleLocaleReleaseNotes(): void {
    const staleFilePaths = [
        ...localeStoreFolders
            .filter(hasPublishedIosLocale)
            .map(({ iosLocale }) => join(metadataDirectory, 'ios', iosLocale, 'release_notes.txt')),
        ...localeStoreFolders
            .filter(({ androidLocale }) => androidLocale !== 'en-US')
            .map(({ androidLocale }) => join(metadataDirectory, 'android', androidLocale, 'changelogs', 'default.txt'))
    ].filter(filePath => existsSync(filePath));

    if (staleFilePaths.length === 0) {
        return;
    }

    console.warn('Locale release notes that may now be stale against the refreshed en-US copy:');

    for (const staleFilePath of staleFilePaths) {
        const { mtime } = statSync(staleFilePath);
        console.warn(`  ${staleFilePath} (last modified ${mtime.toISOString()})`);
    }
}

const releaseNotesStateSchema = Schema.fromJsonString(
    Schema.Struct({
        baseRef: Schema.String,
        generatedAtCommit: Schema.String,
        generatedFor: Schema.String
    })
);

type ReleaseNotesState = typeof releaseNotesStateSchema.Type;

function writeReleaseNotesState(state: ReleaseNotesState): void {
    writeFileSync(releaseNotesStatePath, `${JSON.stringify(state, undefined, 4)}\n`, 'utf8');
    console.log(`  ${releaseNotesStatePath}`);
}

function checkReleaseNotesFreshness(): void {
    if (!existsSync(releaseNotesStatePath)) {
        console.log(
            '::warning::Store release notes have never been generated in this branch. Run "bun run --filter @suuudokuuu/game-app store:notes" locally and commit the result.'
        );

        return;
    }

    const state = Schema.decodeSync(releaseNotesStateSchema)(readFileSync(releaseNotesStatePath, 'utf8'));

    let commitSubjectsSinceGeneration: string[];
    try {
        commitSubjectsSinceGeneration = getCommitSubjects(state.generatedAtCommit, 'HEAD');
    } catch {
        console.log(
            `::warning::Store release notes state points at unknown commit ${state.generatedAtCommit}; regenerate with "bun run --filter @suuudokuuu/game-app store:notes".`
        );

        return;
    }

    const unreflectedBullets = getReleaseNoteBullets(commitSubjectsSinceGeneration);

    if (unreflectedBullets.length === 0) {
        console.log(`Store release notes are fresh (generated for ${state.generatedFor} at ${state.generatedAtCommit}).`);

        return;
    }

    console.log(
        `::warning::Store release notes may be stale: ${unreflectedBullets.length} user-facing commits landed after generation for ${state.generatedFor}.`
    );

    for (const unreflectedBullet of unreflectedBullets) {
        console.log(`  - ${unreflectedBullet}`);
    }
}

function generateFallbackEnglishStoreReleaseNotes(bullets: string[], baseRef: string | undefined, headRef: string): void {
    const releaseNotes = renderReleaseNotes(bullets);
    const iosReleaseNotesPath = join(metadataDirectory, 'ios', 'en-US', 'release_notes.txt');
    const androidChangelogPath = join(metadataDirectory, 'android', 'en-US', 'changelogs', 'default.txt');

    writeReleaseNotesFile(iosReleaseNotesPath, trimToCharacterLimit(releaseNotes, iosReleaseNotesCharacterLimit));
    writeReleaseNotesFile(androidChangelogPath, trimToLineBoundary(releaseNotes, androidChangelogCharacterLimit));

    console.log(`Generated store release notes from ${baseRef ?? '(initial commit)'}..${headRef}`);
    console.log(`  ${iosReleaseNotesPath}`);
    console.log(`  ${androidChangelogPath}`);

    reportStaleLocaleReleaseNotes();
}

async function main(): Promise<void> {
    if (process.argv.includes('--check')) {
        checkReleaseNotesFreshness();

        return;
    }

    const latestTag = getLatestTag();
    const headCommit = getHeadCommit();
    const isPendingRelease = headCommit !== getTagCommit(latestTag);
    const previousTag = getPreviousTag(latestTag);
    const baseRef = isPendingRelease ? latestTag : previousTag;
    const headRef = isPendingRelease ? 'HEAD' : latestTag;
    const commitSubjects = getCommitSubjects(baseRef, headRef);
    const bullets = getReleaseNoteBullets(commitSubjects);
    const version = isPendingRelease ? `${readAppVersion()} (upcoming release)` : latestTag.replace(/^v/u, '');

    let hasGeneratedNotes = false;

    if (isNotEmptyString(process.env['ANTHROPIC_API_KEY'])) {
        try {
            await generateLocalizedStoreReleaseNotes(bullets, version, metadataDirectory);
            hasGeneratedNotes = true;
        } catch (error) {
            console.warn(`Falling back to plain English store release notes: ${getErrorMessage(error)}`);
        }
    }

    if (!hasGeneratedNotes) {
        generateFallbackEnglishStoreReleaseNotes(bullets, baseRef, headRef);
    }

    writeReleaseNotesState({
        baseRef: baseRef ?? '(initial commit)',
        generatedAtCommit: headCommit,
        generatedFor: version
    });
}

await main().catch((error: unknown) => {
    console.error(getErrorMessage(error));
    process.exitCode = 1;
});
