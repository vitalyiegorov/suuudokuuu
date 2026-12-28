# Shared UI Package

Shared React Native components and hooks, consumed by the Expo app.

- Each component family has a module: `button`, `fit-text`, `layout`, `metric-strip`, `progress-bar`, `settings`, `surface-card` and `toggle`. `toggle` also holds the reduced motion context and the Unistyles helper for animated styles. `src/@generic` holds only what two modules share.
- Define themed styles in the `style` folder of the module with `StyleSheet.create(theme => ...)` from Unistyles. Static colors belong in styles; use `withUnistyles` for themed non-style props and `useUnistyles` only when an animated component needs theme values. React Compiler keeps the result of `resolveUnistyleForAnimated` for good, so its type rejects colors: an animated component takes them from the theme.
- Use Unistyles variants for supported visual differences. Keep only variants used by consumers, and preserve caller style overrides.
- Export components from `src/index.ts` and keep implementation helpers internal. Do not add other entry points. The theme contract and the design tokens are in `@suuudokuuu/theme`, and `unistyles-env.d.ts` gives them to the Unistyles types of this package.
- Supply `ReduceMotionContext` from the application's resolved system and user motion preference. Shared UI does not subscribe to platform motion settings.
- Follow the root component, accessibility, Effect and testing rules. Pure utility tests live under `test`; retain the package coverage gates.
