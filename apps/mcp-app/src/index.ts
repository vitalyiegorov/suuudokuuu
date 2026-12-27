import { INTERNAL_ERROR, JSONRPC_VERSION, WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/server';

import { createServer } from './sudoku-server/util/create-server.util.ts';

const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Expose-Headers': 'MCP-Protocol-Version',
    Vary: 'Origin'
};

const handlePost = async (request: Request): Promise<Response> => {
    const server = createServer();
    const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true });

    try {
        await server.connect(transport);
        const response = await transport.handleRequest(request);
        const headers = new Headers(response.headers);

        for (const [name, value] of Object.entries(CORS_HEADERS)) {
            headers.set(name, value);
        }

        return new Response(response.body, { status: response.status, headers });
    } finally {
        await server.close();
    }
};

export const fetch = async (request: Request): Promise<Response> => {
    if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method !== 'POST') {
        return new Response(null, { status: 405, headers: { ...CORS_HEADERS, Allow: 'POST, OPTIONS' } });
    }

    try {
        return await handlePost(request);
    } catch {
        return Response.json(
            {
                jsonrpc: JSONRPC_VERSION,
                id: null,
                error: { code: INTERNAL_ERROR, message: 'Suuudokuuu could not process this request. Retry the request.' }
            },
            { status: 500, headers: CORS_HEADERS }
        );
    }
};

export default { fetch };
