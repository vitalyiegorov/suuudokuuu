import { readFileSync } from 'node:fs';
import { isAbsolute, join, resolve } from 'node:path';

import { AllLocales, AllScenes, sceneScreenshotBaseName } from '../../../tests/app-tests/scripts/screenshot-scenes.ts';

export interface Cell {
    readonly test: string;
    readonly locale: string;
    readonly appearance: string;
    readonly path: string;
}

const SCENE_NAMES = new Map(AllScenes.map(scene => [scene.name, sceneScreenshotBaseName(scene)]));

const list = (value: string | undefined, fallback: string): string[] =>
    (value ?? fallback)
        .split(',')
        .map(entry => entry.trim())
        .filter(entry => entry !== '');

export function fail(message: string): never {
    throw new Error(`capture plan: ${message}`);
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

function parseCell(value: unknown, index: number, sceneTests: readonly string[]): Cell {
    if (!isRecord(value)) {
        fail(`cell ${index} is not an object`);
    }
    const { test, locale, appearance, path } = value;
    if (typeof test !== 'string' || !sceneTests.includes(test)) {
        fail(`cell ${index} names no scene test: ${String(test)}`);
    }
    if (typeof locale !== 'string' || !AllLocales.includes(locale) || (appearance !== 'light' && appearance !== 'dark')) {
        fail(`cell ${index} (${test}) needs a locale and a light or dark appearance`);
    }
    if (typeof path !== 'string' || !isAbsolute(path) || !path.endsWith('.png')) {
        fail(`cell ${index} (${test}) path must be an absolute .png path`);
    }

    return { test, locale, appearance, path };
}

const rawDirectory = (platform: string, device: string): string[] =>
    platform === 'android' ? ['android'] : ['ios', device.startsWith('iPad') ? 'ipad' : 'iphone'];

export function plan(sceneTests: readonly string[], env: NodeJS.ProcessEnv = process.env): readonly Cell[] {
    if (env.SCREENSHOT_PLAN !== undefined && env.SCREENSHOT_PLAN !== '') {
        const parsed: unknown = JSON.parse(readFileSync(env.SCREENSHOT_PLAN, 'utf8'));
        if (!Array.isArray(parsed) || parsed.length === 0) {
            fail(`${env.SCREENSHOT_PLAN} holds no cells`);
        }

        return parsed.map((cell, index) => parseCell(cell, index, sceneTests));
    }
    const scenes = list(env.SCREENSHOT_SCENES, sceneTests.join(','));
    const platform = env.SCREENSHOT_PLATFORM ?? 'ios';
    const root = resolve(join(import.meta.dirname, '../../.e2e/media/raw'), ...rawDirectory(platform, env.SCREENSHOT_DEVICE ?? ''));

    return scenes.flatMap(test =>
        list(env.SCREENSHOT_LOCALES, 'en').flatMap(locale =>
            list(env.SCREENSHOT_APPEARANCES, 'dark').map((appearance, index) =>
                parseCell(
                    {
                        test,
                        locale,
                        appearance,
                        path: join(root, locale, appearance, `${SCENE_NAMES.get(test) ?? test}.png`)
                    },
                    index,
                    sceneTests
                )
            )
        )
    );
}
