const stringList = { type: "array", items: { type: "string" } };

/** Shared option shape of the structure and naming rules. */
export const OPTIONS_SCHEMA: readonly object[] = [
  {
    type: "object",
    properties: {
      workspaceRoots: stringList,
      packageWorkspaces: stringList,
      frameworkDirs: stringList,
      frameworkFiles: stringList,
      frameworkExports: stringList,
      entryDirs: stringList,
      entryFiles: stringList,
      kinds: stringList,
      suffixKinds: stringList,
      platforms: stringList,
      privateKinds: stringList,
      rootModules: { type: "object", additionalProperties: { type: "string" } },
      packageDirections: {
        type: "object",
        additionalProperties: {
          anyOf: [
            stringList,
            {
              type: "object",
              properties: { src: stringList, test: stringList },
              additionalProperties: false,
            },
          ],
        },
      },
    },
    additionalProperties: false,
  },
];
