import { sudokuInChatGptAndClaudePageMetadata } from "../../../product/metadata/sudoku-in-chat-gpt-and-claude-page.metadata.ts";
import { SudokuInChatGptAndClaudePage } from "../../../product/screen/sudoku-in-chat-gpt-and-claude-page.screen.tsx";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(sudokuInChatGptAndClaudePageMetadata);

export default SudokuInChatGptAndClaudePage;
