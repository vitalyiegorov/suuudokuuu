# MCP Package

This package serves the Suuudokuuu MCP Apps endpoint and its playable Sudoku widget. The app package deploys it as the public `/mcp` Vercel function.

- Keep Streamable HTTP stateless. Build a server and transport for each POST and keep puzzle progress in the widget's in-memory field engine.
- Keep generated solutions in tool result `_meta` for the board. The solver tool returns its solution explicitly.
- Use the existing puzzle forge, solver, rating, and technique engines. Use Zod only for the MCP SDK's tool schemas.
- `pnpm build` bundles the inline widget into a generated module and compiles the package. Run it before `pnpm ts` or `pnpm test` when running those commands directly in this package.
- Each tool handler lives in `src/tools`, one file per tool named after it, except `new_sudoku` and `daily_sudoku`, which share `register-puzzle-tools.ts`; shared result helpers live in `src/utils` as `*.util.ts`.
- Keep `store/chatgpt/plugin.json` `version` equal to `package.json`; `pnpm store:chatgpt` fails when they differ.
- Keep generated files under `src/generated` out of Git.
