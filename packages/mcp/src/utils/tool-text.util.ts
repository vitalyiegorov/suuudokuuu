import type { TextContent } from '@modelcontextprotocol/server';

export const toolText = (text: string): TextContent => ({ type: 'text', text });
