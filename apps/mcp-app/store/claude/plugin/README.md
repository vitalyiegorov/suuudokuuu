# Suuudokuuu for Claude

Play Sudoku inside Claude. Ask for a puzzle and an interactive board opens in the conversation, with a number pad, pencil notes, undo and step-by-step hints drawn on the board.

## Install

In Claude, add Suuudokuuu from the plugin directory, or add `https://www.suuudokuuu.com/mcp` as a custom connector.

## What it does

- **New puzzles** at seven difficulty levels, from Newbie to Infinity. Every puzzle has exactly one solution and a Sudoku Explainer difficulty rating.
- **Daily puzzle** for the current UTC day, the same one the Suuudokuuu app shows.
- **Play a pasted grid** from a book, a newspaper or another app on the board.
- **Check and solve** a grid: confirm it has exactly one solution, and get the solution and its rating.
- **Logical hints** that name the technique behind the next step and the cells it affects.

Try: "Give me a hard Sudoku I can play here", "Open today's daily Sudoku", or paste an 81-digit grid and ask to play it.

## What it runs, sends and fetches

This plugin contains no code. It adds one remote MCP server, `https://www.suuudokuuu.com/mcp` (Streamable HTTP), run by the Suuudokuuu developer. Its five tools (`new_sudoku`, `daily_sudoku`, `play_sudoku`, `solve_sudoku`, `next_hint`) are read-only and need no account or sign-in. Claude sends the server only the tool arguments: a difficulty level, or a Sudoku grid you provide. Nothing you play or paste is stored on the server; board progress lives only in the chat widget. The board can open links to `https://www.suuudokuuu.com` to continue a puzzle in the Suuudokuuu app.

## Links

- Documentation: https://www.suuudokuuu.com/sudoku-in-chatgpt-and-claude
- Privacy policy: https://www.suuudokuuu.com/privacy-policy
- Terms of use: https://www.suuudokuuu.com/terms-of-use
- Support: https://github.com/vitalyiegorov/suuudokuuu/issues
