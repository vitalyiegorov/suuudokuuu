# Theme

The theme contract, the design tokens and the colour helpers that `ui` and the app share. `src/theme` is the only module.

- `ThemeInterface` is what one theme defines. `UnistylesThemeInterface` adds the tokens that all themes share. The themes themselves are in `apps/game-app/src/theme`.
- This package imports no React, React Native, Unistyles or workspace package. `unistyles.config.ts` in the app loads it before any `ui` component exists, so an import of `ui` here would break the start of the app.
- `validateCustomThemeColors` decides whether a player's own theme is readable. Its contrast limits are behaviour that players see: change them only on purpose, with the tests.
