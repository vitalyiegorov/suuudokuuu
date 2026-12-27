# Suuudokuuu for Claude

Play Sudoku inside Claude. Ask for a puzzle and an interactive board opens in the conversation, with a number pad, pencil notes, undo and step-by-step hints drawn on the board.

## What it does

- **New puzzles** at seven difficulty levels, from Newbie to Infinity. Every puzzle has exactly one solution and a Sudoku Explainer difficulty rating.
- **Daily puzzle** for the current UTC day, the same one the Suuudokuuu app shows.
- **Play a pasted grid** from a book, a newspaper or another app on the board.
- **Check and solve** a grid: confirm it has exactly one solution, and get the solution and its rating.
- **Logical hints** that name the technique behind the next step and the cells it affects.

Try asking Claude for a hard Sudoku you can play here, for today's daily Sudoku, or paste an 81-digit grid and ask to play it.

## What it runs, sends and fetches

This plugin contains no code. It connects Claude to one remote server at www.suuudokuuu.com, run by the Suuudokuuu developer. Its five tools are read-only and need no account or sign-in. Claude sends the server only a difficulty level or a Sudoku grid you provide. Nothing you play or paste is stored on the server; board progress lives only in the board inside the chat. The board can open the Suuudokuuu website to continue a puzzle in the Suuudokuuu app.

## Links

- [Documentation](https://www.suuudokuuu.com/sudoku-in-chatgpt-and-claude)
- [Privacy policy](https://www.suuudokuuu.com/privacy-policy)
- [Terms of use](https://www.suuudokuuu.com/terms-of-use)
- [Support](https://github.com/vitalyiegorov/suuudokuuu/issues)
