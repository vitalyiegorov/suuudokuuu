import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import Anthropic from '@anthropic-ai/sdk';
import * as Schema from 'effect/Schema';

import { isDefined } from '@rnw-community/shared';

const storeNotesModel = process.env['STORE_NOTES_MODEL'] ?? 'claude-opus-5';
const releaseNotesMaxTokens = 64000;
const appStoreNotesCodepointLimit = 3900;
const playChangelogCodepointLimit = 490;

export interface LocaleStoreFolder {
    appLocale: string;
    iosLocale: string | undefined;
    androidLocale: string;
}

export const localeStoreFolders: LocaleStoreFolder[] = [
    { appLocale: 'ar', iosLocale: 'ar-SA', androidLocale: 'ar' },
    { appLocale: 'bn', iosLocale: undefined, androidLocale: 'bn-BD' },
    { appLocale: 'de', iosLocale: 'de-DE', androidLocale: 'de-DE' },
    { appLocale: 'en', iosLocale: 'en-US', androidLocale: 'en-US' },
    { appLocale: 'es', iosLocale: 'es-ES', androidLocale: 'es-ES' },
    { appLocale: 'fr', iosLocale: 'fr-FR', androidLocale: 'fr-FR' },
    { appLocale: 'hi', iosLocale: 'hi', androidLocale: 'hi-IN' },
    { appLocale: 'id', iosLocale: 'id', androidLocale: 'id' },
    { appLocale: 'pt', iosLocale: 'pt-BR', androidLocale: 'pt-BR' },
    { appLocale: 'sv', iosLocale: 'sv', androidLocale: 'sv-SE' },
    { appLocale: 'uk', iosLocale: 'uk', androidLocale: 'uk' },
    { appLocale: 'ur', iosLocale: undefined, androidLocale: 'ur' },
    { appLocale: 'zh', iosLocale: 'zh-Hans', androidLocale: 'zh-CN' }
];

const appLocales = localeStoreFolders.map(({ appLocale }) => appLocale);

const releaseNotesSystemPrompt = `You are the release-notes copywriter for suuudokuuu, a free, source-available Sudoku game for iOS and Android.

Voice: confident, playful, and human. Use short, punchy lines, never corporate or hedgy phrasing. Lead every locale's copy with the single most user-visible change in this release, then use benefit-led bullet points starting with "•" for the rest — describe what the player gains, not what the code did. Never mention AI, bots, automation, or any internal tooling; write as if a person on the team shipped this update.

The brand name "suuudokuuu" is always written in Latin script, lowercase, unchanged — even inside otherwise non-Latin text.

Sudoku solving-technique names (for example "naked pair", "X-Wing", "swordfish") should use the term conventionally used for that technique in each target language, never a literal word-for-word translation.

Match the register speakers expect for each locale: Ukrainian uses the informal "ти" form, German uses "du", Indonesian uses "kamu", French uses "vous", Portuguese uses "você", Spanish uses "tú". For every other locale, use the natural informal, friendly register a mobile game would use.

For every locale, write native-quality, idiomatic copy — never a literal translation from English. Produce two variants per locale:
- "appStore": Apple App Store "What's New" release notes, aiming for 600 characters or fewer.
- "play": Google Play changelog, a hard limit of 490 characters, written as 4 to 6 short lines.

Each variant is read only by users of its own store. Never name another platform or store in either variant: no "Android" or "Google Play" in "appStore", no "iOS", "iPhone", "iPad" or "App Store" in "play". Apple rejects an update whose What's New mentions Android. When a change differs per platform, describe only that store's platform without naming it.

Respond with JSON only, matching the provided schema exactly.`;

export function writeReleaseNotesFile(filePath: string, content: string): void {
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, content, 'utf8');
}

function getCodepointLength(text: string): number {
    return Array.from(text).length;
}

function trimToCodepointLineBoundary(text: string, codepointLimit: number): string {
    const codepoints = Array.from(text);

    if (codepoints.length <= codepointLimit) {
        return text;
    }

    const truncatedText = codepoints.slice(0, codepointLimit).join('');
    const lastLineBreakIndex = truncatedText.lastIndexOf('\n');
    const boundaryIndex = lastLineBreakIndex > 0 ? lastLineBreakIndex : truncatedText.length;

    return truncatedText.slice(0, boundaryIndex).trimEnd();
}

function buildReleaseNotesUserPrompt(bullets: string[], version: string): string {
    const commitList =
        bullets.length === 0
            ? '(No user-facing changes were recorded for this release; write stability and quality improvement copy.)'
            : bullets.map(bullet => `- ${bullet}`).join('\n');

    return [
        `suuudokuuu version ${version} is releasing with these user-facing changes:`,
        commitList,
        '',
        'Write release notes for every one of the 13 app locales: ar, bn, de, en, es, fr, hi, id, pt, sv, uk, ur, zh.',
        'For each locale write two variants:',
        '- "appStore": Apple App Store "What\'s New" release notes, aiming for 600 characters or fewer.',
        '- "play": Google Play changelog, a hard limit of 490 characters, written as 4 to 6 short lines.',
        'Write native-quality, idiomatic copy for each locale — never a literal translation from English.',
        'Respond with JSON only, matching the provided schema exactly.'
    ].join('\n');
}

interface LengthViolation {
    appLocale: string;
    field: 'appStore' | 'play';
    limit: number;
    length: number;
}

function buildShortenRetryPrompt(originalUserPrompt: string, violations: LengthViolation[]): string {
    const violationLines = violations.map(
        ({ appLocale, field, limit, length }) =>
            `- locale "${appLocale}", field "${field}": ${length} characters, must be ${limit} characters or fewer`
    );

    return [
        originalUserPrompt,
        '',
        'Your previous response exceeded the required limits on these fields:',
        ...violationLines,
        '',
        'Return the complete JSON again for all 13 locales, matching the schema exactly, with only the fields listed above shortened to fit their limits. Keep every other field as strong as before.'
    ].join('\n');
}

const localeReleaseNotesSchema = Schema.Struct({ appStore: Schema.String, play: Schema.String });
const releaseNotesSchema = Schema.Struct({
    locales: Schema.Struct(Object.fromEntries(appLocales.map(appLocale => [appLocale, localeReleaseNotesSchema])))
});

type LocaleReleaseNotesMap = (typeof releaseNotesSchema.Type)['locales'];
interface LocaleReleaseNotes {
    appStore: string;
    play: string;
}

async function requestReleaseNotesCompletion(
    client: Anthropic,
    schema: Record<string, unknown>,
    userPrompt: string
): Promise<Anthropic.Beta.BetaMessage> {
    const stream = client.beta.messages.stream({
        model: storeNotesModel,
        max_tokens: releaseNotesMaxTokens,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system: releaseNotesSystemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
        output_config: { format: { type: 'json_schema', schema } }
    });

    return stream.finalMessage();
}

function isTextContentBlock(block: Anthropic.Beta.BetaContentBlock): block is Anthropic.Beta.BetaTextBlock {
    return block.type === 'text';
}

function parseReleaseNotesMessage(message: Anthropic.Beta.BetaMessage): LocaleReleaseNotesMap {
    const responseText = message.content
        .filter(isTextContentBlock)
        .map(block => block.text)
        .join('');

    return Schema.decodeSync(Schema.fromJsonString(releaseNotesSchema))(responseText).locales;
}

function getLocaleNotes(localeNotes: Record<string, LocaleReleaseNotes>, appLocale: string): LocaleReleaseNotes {
    const notes = localeNotes[appLocale];

    if (!isDefined(notes)) {
        throw new Error(`No release notes for locale ${appLocale}`);
    }

    return notes;
}

function findLengthViolations(localeNotes: LocaleReleaseNotesMap): LengthViolation[] {
    const violations: LengthViolation[] = [];

    for (const appLocale of appLocales) {
        const notes = getLocaleNotes(localeNotes, appLocale);
        const appStoreLength = getCodepointLength(notes.appStore);
        const playLength = getCodepointLength(notes.play);

        if (appStoreLength > appStoreNotesCodepointLimit) {
            violations.push({
                appLocale,
                field: 'appStore',
                limit: appStoreNotesCodepointLimit,
                length: appStoreLength
            });
        }

        if (playLength > playChangelogCodepointLimit) {
            violations.push({ appLocale, field: 'play', limit: playChangelogCodepointLimit, length: playLength });
        }
    }

    return violations;
}

function truncateLocaleNotesToLimits(localeNotes: LocaleReleaseNotesMap): Record<string, LocaleReleaseNotes> {
    return Object.fromEntries(
        appLocales.map(appLocale => {
            const notes = getLocaleNotes(localeNotes, appLocale);
            const truncatedNotes = {
                appStore: trimToCodepointLineBoundary(notes.appStore, appStoreNotesCodepointLimit),
                play: trimToCodepointLineBoundary(notes.play, playChangelogCodepointLimit)
            };

            return [appLocale, truncatedNotes];
        })
    );
}

async function generateLocalizedReleaseNotesWithClaude(bullets: string[], version: string): Promise<Record<string, LocaleReleaseNotes>> {
    const client = new Anthropic();
    const { schema } = Schema.toJsonSchemaDocument(releaseNotesSchema, { onExcessProperty: 'error' });
    const userPrompt = buildReleaseNotesUserPrompt(bullets, version);
    const message = await requestReleaseNotesCompletion(client, schema, userPrompt);

    if (message.stop_reason === 'refusal') {
        throw new Error('Claude refused to generate localized store release notes.');
    }

    const localeNotes = parseReleaseNotesMessage(message);
    const violations = findLengthViolations(localeNotes);

    if (violations.length === 0) {
        return localeNotes;
    }

    const retryPrompt = buildShortenRetryPrompt(userPrompt, violations);
    const retryMessage = await requestReleaseNotesCompletion(client, schema, retryPrompt);

    if (retryMessage.stop_reason === 'refusal') {
        return truncateLocaleNotesToLimits(localeNotes);
    }

    const retriedLocaleNotes = parseReleaseNotesMessage(retryMessage);
    const retryViolations = findLengthViolations(retriedLocaleNotes);

    return retryViolations.length === 0 ? retriedLocaleNotes : truncateLocaleNotesToLimits(retriedLocaleNotes);
}

function writeLocalizedReleaseNotesFiles(localeNotes: Record<string, LocaleReleaseNotes>, metadataDirectory: string): string[] {
    const writtenFilePaths: string[] = [];

    for (const { appLocale, iosLocale, androidLocale } of localeStoreFolders) {
        const notes = getLocaleNotes(localeNotes, appLocale);

        if (iosLocale !== undefined) {
            const iosReleaseNotesPath = join(metadataDirectory, 'ios', iosLocale, 'release_notes.txt');
            writeReleaseNotesFile(iosReleaseNotesPath, notes.appStore);
            writtenFilePaths.push(iosReleaseNotesPath);
        }

        const androidChangelogPath = join(metadataDirectory, 'android', androidLocale, 'changelogs', 'default.txt');
        writeReleaseNotesFile(androidChangelogPath, notes.play);
        writtenFilePaths.push(androidChangelogPath);
    }

    return writtenFilePaths;
}

export async function generateLocalizedStoreReleaseNotes(bullets: string[], version: string, metadataDirectory: string): Promise<void> {
    const localeNotes = await generateLocalizedReleaseNotesWithClaude(bullets, version);
    const writtenFilePaths = writeLocalizedReleaseNotesFiles(localeNotes, metadataDirectory);

    console.log(`Generated LLM-written localized store release notes for version ${version} using ${storeNotesModel}.`);

    for (const writtenFilePath of writtenFilePaths) {
        console.log(`  ${writtenFilePath}`);
    }
}
