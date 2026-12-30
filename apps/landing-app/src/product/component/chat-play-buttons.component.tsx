import { isDefined } from "@rnw-community/shared";

import { SITE_LINKS } from "../../@generic/constant/site-links.constant.ts";
import { DIFFICULTY_NAMES } from "../../difficulty/constant/difficulty-names.constant.ts";

import type { ChatPlayLabelsInterface } from "../interface/chat-play-labels.interface.ts";
import type { DifficultyEnum } from "@suuudokuuu/generator";

const CHATGPT_PROMPT_URL = "https://chatgpt.com/?q=";

const englishLabels: ChatPlayLabelsInterface = {
  playInChatGpt: "Play in ChatGPT",
  addToClaude: "Add to Claude",
  addPluginFirst: "Add the plugin first",
};

interface Props {
  readonly difficulty: DifficultyEnum;
  readonly puzzle?: string;
  readonly labels?: ChatPlayLabelsInterface;
}

export const ChatPlayButtons = ({ difficulty, labels = englishLabels, puzzle }: Props) => {
  const prompt = isDefined(puzzle)
    ? `Use Suuudokuuu to play this Sudoku: ${puzzle}`
    : `Use Suuudokuuu to give me a ${DIFFICULTY_NAMES[difficulty]} Sudoku`;

  return (
    <div className="chat-play-buttons">
      <div className="chat-play-buttons__action">
        <a
          className="technique-embed__action"
          href={`${CHATGPT_PROMPT_URL}${encodeURIComponent(prompt)}`}
          rel="noopener noreferrer"
          target="_blank"
        >
          {labels.playInChatGpt}
        </a>
        <a
          className="chat-play-buttons__setup"
          href={SITE_LINKS.CHATGPT_PLUGIN}
          rel="noopener noreferrer"
          target="_blank"
        >
          {labels.addPluginFirst}
        </a>
      </div>
      <div className="chat-play-buttons__action">
        <a
          className="technique-embed__action"
          href={SITE_LINKS.CLAUDE_PLUGIN}
          rel="noopener noreferrer"
          target="_blank"
        >
          {labels.addToClaude}
        </a>
      </div>
    </div>
  );
};
