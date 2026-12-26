import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as Schema from 'effect/Schema';
import { build } from 'esbuild';

import { getErrorMessage, isNotEmptyArray, isString } from '@rnw-community/shared';

const scriptDirectory = import.meta.dirname;
const appDirectory = dirname(scriptDirectory);
const appsDirectory = dirname(appDirectory);
const webExportDirectory = join(appDirectory, 'dist');
const webExportEntryFile = join(webExportDirectory, 'index.html');
const landingExportDirectory = join(appsDirectory, 'landing-app', 'out');
const landingExportEntryFile = join(landingExportDirectory, 'index.html');
const vercelConfigFile = join(appDirectory, 'vercel.json');
const buildOutputDirectory = join(appDirectory, '.vercel', 'output');
const staticOutputDirectory = join(buildOutputDirectory, 'static');
const functionsOutputDirectory = join(buildOutputDirectory, 'functions', 'api');

const buildOutputApiVersion = 3;
const jsonIndentation = 4;

const appShellDirectoryName = '_app';
const htmlExtension = '.html';
const htmlDocumentContentType = 'text/html; charset=utf-8';
const indexDocumentName = `index${htmlExtension}`;
const notFoundDocumentName = `404${htmlExtension}`;

const appShellOutputDirectory = join(staticOutputDirectory, appShellDirectoryName);
const appShellOutputFile = join(appShellOutputDirectory, indexDocumentName);

const betaEndpointNames = readdirSync(join(appDirectory, 'vercel-functions', 'api', 'beta'), { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.ts'))
    .map(entry => basename(entry.name, '.ts'));

const functionConfiguration = {
    handler: 'index.mjs',
    launcherType: 'Nodejs',
    runtime: 'nodejs22.x'
};

const vercelRouteSchema = Schema.StructWithRest(Schema.Struct({ dest: Schema.optionalKey(Schema.String) }), [
    Schema.Record(Schema.String, Schema.Unknown)
]);
const vercelConfigSchema = Schema.fromJsonString(Schema.Struct({ routes: Schema.Array(vercelRouteSchema) }));

const writeJsonFile = (filePath: string, value: unknown) => {
    writeFileSync(filePath, `${JSON.stringify(value, null, jsonIndentation)}\n`);
};

const readVercelRoutes = () => Schema.decodeSync(vercelConfigSchema)(readFileSync(vercelConfigFile, 'utf8')).routes;

const assertExportExists = (entryFile: string, exportName: string, buildCommand: string) => {
    if (!existsSync(entryFile)) {
        throw new Error(`Missing ${exportName}, run "${buildCommand}" first: ${entryFile}`);
    }
};

const collectRelativeFilePaths = (directory: string, relativeDirectory: string): string[] =>
    readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
        const entryRelativePath = relativeDirectory === '' ? entry.name : `${relativeDirectory}/${entry.name}`;

        return entry.isDirectory() ? collectRelativeFilePaths(join(directory, entry.name), entryRelativePath) : [entryRelativePath];
    });

const createLandingCleanUrlOverrides = (landingRelativePaths: string[]) => {
    const overridablePaths = landingRelativePaths.filter(
        relativePath =>
            relativePath.endsWith(htmlExtension) && basename(relativePath) !== indexDocumentName && relativePath !== notFoundDocumentName
    );

    return Object.fromEntries(
        overridablePaths.map(relativePath => [
            relativePath,
            { contentType: htmlDocumentContentType, path: relativePath.slice(0, -htmlExtension.length) }
        ])
    );
};

const warnAboutClobberedWebExportFiles = (webExportRelativePaths: string[], landingRelativePaths: string[]) => {
    const clobberedPaths = webExportRelativePaths.filter(
        relativePath => relativePath !== indexDocumentName && landingRelativePaths.includes(relativePath)
    );

    if (isNotEmptyArray(clobberedPaths)) {
        console.warn(`Landing files take precedence over the web export for: ${clobberedPaths.join(', ')}`);
    }
};

const stylesheetPreloadPattern = /<link rel="preload" href="[^"]+\.css" as="style">\n?/gu;
const stylesheetPattern = /<link rel="stylesheet" href="([^"]+)">/gu;
const deferredScriptPattern = /<script src="([^"]+)" defer><\/script>/gu;
const unsafeScriptCharacterPattern = /[<>\u2028\u2029]/gu;
const hexadecimalRadix = 16;

const createAppShellDocument = () => {
    const exportedDocument = readFileSync(webExportEntryFile, 'utf8');
    const scriptSources = Array.from(exportedDocument.matchAll(deferredScriptPattern), ([, source]) => source);

    if (!isNotEmptyArray(scriptSources)) {
        throw new Error(`No deferred scripts found in ${webExportEntryFile}`);
    }

    const scriptLoader = `<script>(function(){function load(){${JSON.stringify(scriptSources).replaceAll(unsafeScriptCharacterPattern, character => `\\u${character.charCodeAt(0).toString(hexadecimalRadix).padStart(4, '0')}`)}.forEach(function(source){var script=document.createElement("script");script.src=source;script.async=false;document.body.appendChild(script)})}if(document.visibilityState==="hidden"){load()}else{requestAnimationFrame(function(){setTimeout(load)})}})()</script>`;

    return exportedDocument
        .replaceAll(stylesheetPreloadPattern, '')
        .replaceAll(
            stylesheetPattern,
            (_stylesheetLink, href: string) => `<style>${readFileSync(join(webExportDirectory, href), 'utf8')}</style>`
        )
        .replaceAll(deferredScriptPattern, '')
        .replace('</body>', `${scriptLoader}</body>`);
};

const assertStaticDestinationsExist = (routes: readonly { readonly dest?: string }[]) => {
    const htmlDestinations = routes.flatMap(route => (isString(route.dest) && route.dest.endsWith(htmlExtension) ? [route.dest] : []));
    const missingDestinations = htmlDestinations.filter(destination => !existsSync(join(staticOutputDirectory, destination)));

    if (isNotEmptyArray(missingDestinations)) {
        throw new Error(`Vercel routes point to missing static files: ${missingDestinations.join(', ')}`);
    }
};

const composeStaticOutput = () => {
    rmSync(buildOutputDirectory, { force: true, recursive: true });
    mkdirSync(functionsOutputDirectory, { recursive: true });
    cpSync(webExportDirectory, staticOutputDirectory, { filter: source => source !== webExportEntryFile, recursive: true });
    mkdirSync(appShellOutputDirectory, { recursive: true });
    writeFileSync(appShellOutputFile, createAppShellDocument());
    cpSync(landingExportDirectory, staticOutputDirectory, { recursive: true });
};

const createEndpointEntryContents = (endpointModule: string) =>
    [
        `import endpoint from ${JSON.stringify(endpointModule)};`,
        `import { createNodeHandler } from './vercel-functions/shared/create-node-handler.util.ts';`,
        ``,
        `export default createNodeHandler(endpoint);`,
        ``
    ].join('\n');

const buildFunction = async (functionPath: string, endpointModule: string) => {
    const functionDirectory = join(functionsOutputDirectory, `${functionPath}.func`);

    await build({
        bundle: true,
        format: 'esm',
        logLevel: 'warning',
        outfile: join(functionDirectory, 'index.mjs'),
        platform: 'node',
        sourcemap: false,
        stdin: {
            contents: createEndpointEntryContents(endpointModule),
            loader: 'ts',
            resolveDir: appDirectory,
            sourcefile: `${functionPath}.entry.ts`
        },
        target: 'node22'
    });

    writeJsonFile(join(functionDirectory, '.vc-config.json'), functionConfiguration);
};

async function main(): Promise<void> {
    assertExportExists(webExportEntryFile, 'Expo web export', 'bunx --no-install turbo run export:web --filter=@suuudokuuu/game-app');
    assertExportExists(landingExportEntryFile, 'landing export', 'bun run --filter @suuudokuuu/landing-app build');

    const routes = readVercelRoutes();
    const webExportRelativePaths = collectRelativeFilePaths(webExportDirectory, '');
    const landingRelativePaths = collectRelativeFilePaths(landingExportDirectory, '');

    warnAboutClobberedWebExportFiles(webExportRelativePaths, landingRelativePaths);

    composeStaticOutput();

    await Promise.all([
        ...betaEndpointNames.map(name => buildFunction(`beta/${name}`, `./vercel-functions/api/beta/${name}.ts`)),
        buildFunction('mcp', fileURLToPath(import.meta.resolve('@suuudokuuu/mcp-app')))
    ]);

    assertStaticDestinationsExist(routes);

    writeJsonFile(join(buildOutputDirectory, 'config.json'), {
        overrides: createLandingCleanUrlOverrides(landingRelativePaths),
        routes,
        version: buildOutputApiVersion
    });

    console.info(`Vercel build output is ready: ${buildOutputDirectory}`);
}

await main().catch((error: unknown) => {
    console.error(getErrorMessage(error));
    process.exitCode = 1;
});
