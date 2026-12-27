import { toolText } from "./tool-text.util.ts";

import type { CallToolResult } from "@modelcontextprotocol/server";

export const toolError = (text: string): CallToolResult => ({
  isError: true,
  content: [toolText(text)],
});
