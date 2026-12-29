import type { Page } from "@playwright/test";

const pausedKey = "database-rewrite-paused";

export const rewriteDatabaseMessages = async (page: Page, pattern: string, replacement: string) => {
  await page.addInitScript(
    ([patternSource, replacementText, key]) => {
      const rewrite = (value: unknown): unknown => {
        if (Array.isArray(value)) {
          return value.map(rewrite);
        }

        return typeof value === "string"
          ? value.replace(new RegExp(patternSource, "u"), replacementText)
          : value;
      };

      window.Worker = class extends Worker {
        override postMessage(message: unknown) {
          super.postMessage(sessionStorage.getItem(key) === null ? rewrite(message) : message, []);
        }
      };
    },
    [pattern, replacement, pausedKey] as const,
  );

  return {
    pause: () => page.evaluate((key) => sessionStorage.setItem(key, ""), pausedKey),
    resume: () => page.evaluate((key) => sessionStorage.removeItem(key), pausedKey),
  };
};
