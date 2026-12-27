import type { Page } from '@playwright/test';

export const rewriteDatabaseMessages = (page: Page, pattern: string, replacement: string) =>
    page.addInitScript(
        ([patternSource, replacementText]) => {
            const rewrite = (value: unknown): unknown => {
                if (Array.isArray(value)) {
                    return value.map(rewrite);
                }

                return typeof value === 'string' ? value.replace(new RegExp(patternSource, 'u'), replacementText) : value;
            };

            window.Worker = class extends Worker {
                override postMessage(message: unknown) {
                    super.postMessage(rewrite(message), []);
                }
            };
        },
        [pattern, replacement] as const
    );
