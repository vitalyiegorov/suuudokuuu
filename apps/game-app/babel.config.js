module.exports = function (api) {
  api.cache(true);

  return {
    presets: [["babel-preset-expo", { worklets: false }]],
    plugins: [
      "macros",
      "@lingui/babel-plugin-lingui-macro",
      [
        "react-native-worklets/plugin",
        { bundleMode: true, importForwarding: { moduleNames: ["@suuudokuuu/puzzle-forge"] } },
      ],
    ],
  };
};
