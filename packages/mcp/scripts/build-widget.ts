import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { build } from 'esbuild';

import { getErrorMessage, isNotEmptyString } from '@rnw-community/shared';

import packageJson from '../package.json' with { type: 'json' };

const packageDirectory = fileURLToPath(new URL('../', import.meta.url));
const generatedDirectory = new URL('../src/generated/', import.meta.url);

const buildWidget = async () => {
    const { outputFiles } = await build({
        absWorkingDir: packageDirectory,
        bundle: true,
        entryPoints: ['src/widget/board.tsx'],
        format: 'iife',
        jsx: 'automatic',
        legalComments: 'inline',
        minify: true,
        outdir: 'dist/widget',
        target: 'es2022',
        write: false
    });
    const stylesheet = outputFiles.find(file => file.path.endsWith('.css'))?.text;
    const script = outputFiles.find(file => file.path.endsWith('.js'))?.text;

    if (!isNotEmptyString(stylesheet) || !isNotEmptyString(script)) {
        throw new Error('The board widget build must emit both CSS and JavaScript');
    }

    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Suuudokuuu</title><style>${stylesheet}</style></head><body><main id="board"></main><script>${script}</script></body></html>`;

    const appIconDataUri = `data:image/png;base64,${readFileSync(new URL('../assets/icon-256.png', import.meta.url)).toString('base64')}`;

    mkdirSync(generatedDirectory, { recursive: true });
    writeFileSync(
        new URL('board.ts', generatedDirectory),
        [
            `export const boardHtml: string = ${JSON.stringify(html)};`,
            `export const version: string = ${JSON.stringify(packageJson.version)};`,
            `export const appIconDataUri: string = ${JSON.stringify(appIconDataUri)};`,
            ''
        ].join('\n')
    );
};

buildWidget().catch((error: unknown) => {
    console.error(getErrorMessage(error));
    process.exitCode = 1;
});
