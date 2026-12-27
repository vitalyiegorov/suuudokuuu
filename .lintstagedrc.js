const quoteFileNames = (fileNames) =>
  fileNames.map((fileName) => JSON.stringify(fileName)).join(" ");

const getLintTarget = (fileName) => {
  const relativePath = fileName.slice(process.cwd().length + 1);
  const workspace = relativePath.match(/^(?:apps|packages|tests)\/[^/]+|^e2e(?=\/)/u);

  return workspace?.[0] ?? relativePath;
};

module.exports = {
  "*": (fileNames) => {
    const lintTargets = [
      ...new Set(
        fileNames.filter((fileName) => /\.(?:ts|tsx|mts|cts)$/u.test(fileName)).map(getLintTarget),
      ),
    ];
    const targets = quoteFileNames(lintTargets);
    const lintCommands =
      lintTargets.length > 0
        ? [
            `bun lint --no-script --type-aware --deny-warnings --no-error-on-unmatched-pattern ${targets}`,
            "bun run lint:effect",
          ]
        : [];

    return [
      ...lintCommands,
      `bun fmt --no-script --no-error-on-unmatched-pattern ${quoteFileNames(fileNames)}`,
    ];
  },
};
