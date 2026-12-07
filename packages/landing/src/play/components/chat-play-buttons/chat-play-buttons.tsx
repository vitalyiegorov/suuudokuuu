import { isDefined } from '@rnw-community/shared';

import { sudokuInChatGptAndClaudePageMetadata } from '../../../app/(en)/sudoku-in-chatgpt-and-claude/metadata';
import { DIFFICULTY_NAMES } from '../../../difficulty/constants/difficulty-name.constant';
import { CHAT_PLAY_LINKS } from '../../constants/chat-play-links.constant';

import type { DifficultyEnum } from '@suuudokuuu/generator';

interface Props {
    readonly difficulty: DifficultyEnum;
    readonly puzzle?: string;
}

export const ChatPlayButtons = ({ difficulty, puzzle }: Props) => {
    const prompt = isDefined(puzzle)
        ? `Use Suuudokuuu to play this Sudoku: ${puzzle}`
        : `Use Suuudokuuu to give me a ${DIFFICULTY_NAMES[difficulty]} Sudoku`;
    const encodedPrompt = encodeURIComponent(prompt);

    return (
        <div className="chat-play-buttons">
            {Object.values(CHAT_PLAY_LINKS).map(({ listingUrl, name, promptUrl, setupAnchor }) => {
                const setupHref = `${sudokuInChatGptAndClaudePageMetadata.path}#${setupAnchor}`;
                const playHref = listingUrl ?? (isDefined(promptUrl) ? `${promptUrl}${encodedPrompt}` : setupHref);

                return (
                    <div className="chat-play-buttons__action" key={setupAnchor}>
                        <a className="technique-embed__action" href={playHref} rel="noopener noreferrer" target="_blank">
                            Play in {name}
                        </a>
                        {isDefined(listingUrl) ? null : (
                            <a aria-label={`Set up first in ${name}`} className="chat-play-buttons__setup" href={setupHref}>
                                Set up first
                            </a>
                        )}
                    </div>
                );
            })}
        </div>
    );
};
