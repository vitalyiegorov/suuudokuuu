import { RESOURCE_MIME_TYPE, registerAppResource } from '@modelcontextprotocol/ext-apps/server';

import { SITE_ORIGIN } from '../../@generic/constant/site-origin.constant.ts';
import { boardHtml } from '../../generated/board.ts';
import { BOARD_URI } from '../constant/board-uri.constant.ts';

import type { McpServer } from '@modelcontextprotocol/server';

const WIDGET_DESCRIPTION =
    'An interactive Sudoku board the player already sees and plays: grid, number pad, notes, timer, mistakes, step-by-step hints, and new puzzles. Do not redraw the grid in text.';

export const registerBoardResource = (server: McpServer): void => {
    registerAppResource(server, 'Sudoku board', BOARD_URI, { description: WIDGET_DESCRIPTION }, () => ({
        contents: [
            {
                uri: BOARD_URI,
                mimeType: RESOURCE_MIME_TYPE,
                text: boardHtml,
                _meta: {
                    ui: {
                        prefersBorder: true,
                        csp: { connectDomains: [], resourceDomains: [] }
                    },
                    'openai/widgetDescription': WIDGET_DESCRIPTION,
                    'openai/widgetPrefersBorder': true,
                    'openai/widgetDomain': SITE_ORIGIN,
                    'openai/widgetCSP': { redirect_domains: [SITE_ORIGIN] }
                }
            }
        ]
    }));
};
