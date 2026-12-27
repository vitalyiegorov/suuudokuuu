import { defineConfig, devices } from '@playwright/test';

import { isDefined } from '@rnw-community/shared';

import { ServedBuildDirectoriesConstant } from './src/@generic/constant/served-build-directories.constant.ts';

const { CI } = process.env;
const isCi = isDefined(CI);
const defaultWebServerPort = 4173;
const defaultLandingServerPort = 4174;
const webServerPort = Number(process.env['WEB_E2E_PORT'] ?? defaultWebServerPort);
const landingServerPort = Number(process.env['LANDING_E2E_PORT'] ?? defaultLandingServerPort);
const latencyTag = /@latency/u;

export default defineConfig({
    globalSetup: './global-setup.ts',
    testDir: './specs',
    fullyParallel: true,
    forbidOnly: isCi,
    retries: isCi ? 1 : 0,
    ...(isCi && { workers: '100%' }),
    reporter: [['list'], ['html', { open: 'never' }], ...(isCi ? [['github'] as const] : [])],
    use: {
        baseURL: `http://127.0.0.1:${webServerPort}`,
        locale: 'en-US',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure'
    },
    projects: [
        {
            name: 'chromium',
            testIgnore: /landing\//u,
            grepInvert: latencyTag,
            use: { ...devices['Desktop Chrome'] }
        },
        {
            name: 'mobile-chromium',
            testIgnore: /landing\//u,
            grepInvert: latencyTag,
            use: { ...devices['Pixel 7'] }
        },
        {
            name: 'mobile-webkit',
            testMatch: /(10\.localized-quit-game|11\.backdrop-recomposite)\.spec\.ts/u,
            use: { ...devices['iPhone 14'] }
        },
        {
            name: 'landing-chromium',
            testDir: './specs/landing',
            use: { ...devices['Desktop Chrome'], baseURL: `http://127.0.0.1:${landingServerPort}` }
        },
        {
            name: 'chromium-latency',
            testIgnore: /landing\//u,
            grep: latencyTag,
            workers: 1,
            dependencies: ['chromium', 'mobile-chromium', 'mobile-webkit', 'landing-chromium'],
            use: { ...devices['Desktop Chrome'] }
        },
        {
            name: 'mobile-chromium-latency',
            testIgnore: /landing\//u,
            grep: latencyTag,
            workers: 1,
            dependencies: ['chromium-latency'],
            use: { ...devices['Pixel 7'] }
        }
    ],
    webServer: [
        {
            command: `bun run serve --single --listen ${webServerPort} ${ServedBuildDirectoriesConstant.webApp}`,
            port: webServerPort,
            reuseExistingServer: !isCi
        },
        {
            command: `bun run serve --listen ${landingServerPort} ${ServedBuildDirectoriesConstant.landing}`,
            port: landingServerPort,
            reuseExistingServer: !isCi
        }
    ]
});
