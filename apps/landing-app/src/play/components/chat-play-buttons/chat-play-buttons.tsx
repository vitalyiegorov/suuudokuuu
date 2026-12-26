import { isDefined } from '@rnw-community/shared';

import { sudokuInChatGptAndClaudePageMetadata } from '../../../app/(en)/sudoku-in-chatgpt-and-claude/metadata.ts';
import { DIFFICULTY_NAMES } from '../../../difficulty/constants/difficulty-name.constant.ts';
import { SITE_CHATGPT_PLUGIN_URL } from '../../../seo/constants/site.constant.ts';
import { CHAT_PLAY_LINKS } from '../../constants/chat-play-links.constant.ts';

import type { ChatPlayLabelsInterface } from '../../interfaces/chat-play-labels.interface.ts';
import type { DifficultyEnum } from '@suuudokuuu/generator';

const englishLabels: ChatPlayLabelsInterface = {
    playInChatGpt: 'Play in ChatGPT',
    setUpInClaude: 'Set up in Claude',
    addPluginFirst: 'Add the plugin first'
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
    const encodedPrompt = encodeURIComponent(prompt);

    return (
        <div className="chat-play-buttons">
            {Object.values(CHAT_PLAY_LINKS).map(({ promptUrl, setupAnchor }) => {
                const setupHref = `${sudokuInChatGptAndClaudePageMetadata.path}#${setupAnchor}`;
                const hasPrompt = isDefined(promptUrl);
                const label = hasPrompt ? labels.playInChatGpt : labels.setUpInClaude;
                const destination = hasPrompt
                    ? { href: `${promptUrl}${encodedPrompt}`, rel: 'noopener noreferrer', target: '_blank' }
                    : { href: setupHref };

                return (
                    <div className="chat-play-buttons__action" key={setupAnchor}>
                        <a className="technique-embed__action" {...destination}>
                            {label}
                        </a>
                        {hasPrompt && (
                            <a
                                className="chat-play-buttons__setup"
                                href={SITE_CHATGPT_PLUGIN_URL}
                                rel="noopener noreferrer"
                                target="_blank"
                            >
                                {labels.addPluginFirst}
                            </a>
                        )}
                    </div>
                );
            })}
        </div>
    );
};
