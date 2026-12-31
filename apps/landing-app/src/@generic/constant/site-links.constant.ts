import { SITE_APP_STORE_ID } from "./site-app-store-id.constant.ts";

export const SITE_LINKS = {
  APP_STORE: `https://apps.apple.com/app/id${SITE_APP_STORE_ID}`,
  GOOGLE_PLAY: "https://play.google.com/store/apps/details?id=com.vitaliiyehorov.suuudokuuu",
  CHATGPT_PLUGIN: "https://chatgpt.com/plugins/plugin_asdk_app_6b167b8bbf1081919129b04713a2ed84",
  CLAUDE_PLUGIN:
    "https://claude.ai/customize/plugins/id/4c0489e1-bb6f-414d-9a8f-6598b1644611%40anthropic-plugin-directory?via=directory",
  DONATION: "https://savelife.in.ua/en/donate-en/",
  DONATION_UKRAINIAN: "https://savelife.in.ua/donate/",
  GITHUB: "https://github.com/vitalyiegorov/suuudokuuu",
  LICENSE: "https://github.com/vitalyiegorov/suuudokuuu/blob/main/LICENSE",
  AUTHOR_PROFILE: "https://github.com/vitalyiegorov",
} as const;
