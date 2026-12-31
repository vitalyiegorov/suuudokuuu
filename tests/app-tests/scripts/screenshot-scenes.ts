export interface Scene {
  deepLink?: string;
  name: string;
  sceneState?: string;
  seedDifficulty?: string;
  seedTheme?: string;
}

const RivalChallengeLink =
  "suuudokuuu://shared/_KAOADKxQxGAEwAiG0eSR7tZLUwnibscwQ0-A5fIIKC45kkWcIIQQQRgYUgCGSyNYgAAAAAAAAAAAAASWSrfOcD6yrHa0SAMNhPEITYFvbWxiFMlBQUFBQUFBQUFBQUFBQUFCQkFAgICAgICBQIFCQIJCQUFCQkFAgICAgICAgICAgICAgICAgICAgICAgIA";
const SeededReplayCompletedAt = 1767071700000;
const SeededInfinityCompletedAt = 1767125700000;
const DefaultLocaleIdentifier = "en_US";

const HomeDeepLink = "suuudokuuu://";
export const DefaultSeedDifficulty = "Hell";

export const AllScenes: Scene[] = [
  {
    deepLink: "suuudokuuu://game",
    name: "hero-board",
    sceneState: "hero",
    seedDifficulty: "Hard",
  },
  { deepLink: "suuudokuuu://game", name: "hell", sceneState: "hell", seedDifficulty: "Hell" },
  { deepLink: "suuudokuuu://settings/themes", name: "themes", seedTheme: "colorful" },
  { deepLink: "suuudokuuu://settings/themes/editor", name: "editor", seedTheme: "colorful" },
  { name: "win" },
  { deepLink: RivalChallengeLink, name: "rival" },
  { deepLink: `suuudokuuu://history/Hard/${SeededReplayCompletedAt}`, name: "replay" },
  { deepLink: "suuudokuuu://settings", name: "settings" },
  { deepLink: HomeDeepLink, name: "home", seedDifficulty: "Medium" },
  { deepLink: "suuudokuuu://history", name: "stats" },
  { name: "pause" },
  { deepLink: "suuudokuuu://scoring", name: "scoring" },
  { deepLink: "suuudokuuu://history/Newbie", name: "history" },
  {
    deepLink: "suuudokuuu://game",
    name: "challenge-live",
    sceneState: "challenge-live",
    seedDifficulty: "Nightmare",
  },
  { deepLink: `suuudokuuu://history/Infinity/${SeededInfinityCompletedAt}`, name: "infinity" },
  { name: "import" },
  {
    deepLink: "suuudokuuu://game",
    name: "board",
    sceneState: "board",
    seedDifficulty: "Nightmare",
  },
];

const LocaleIdentifiers: Record<string, string> = {
  ar: "ar_SA",
  bn: "bn_BD",
  de: "de_DE",
  en: "en_US",
  es: "es_ES",
  fr: "fr_FR",
  hi: "hi_IN",
  id: "id_ID",
  pt: "pt_BR",
  sv: "sv_SE",
  uk: "uk_UA",
  ur: "ur_PK",
  zh: "zh_CN",
};

export const AllLocales = Object.keys(LocaleIdentifiers);

export const localeIdentifierFor = (locale: string): string =>
  LocaleIdentifiers[locale] ?? DefaultLocaleIdentifier;

export const sceneScreenshotBaseName = (scene: Scene): string => {
  const sceneNumberPrefix = String(AllScenes.indexOf(scene) + 1).padStart(2, "0");

  return `${sceneNumberPrefix}-${scene.name}`;
};
