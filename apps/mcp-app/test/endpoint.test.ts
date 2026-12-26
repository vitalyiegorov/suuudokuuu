import { expect } from 'bun:test';

import { it } from '@effect/vitest';
import { RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';
import { deserializeMessage, isCallToolResult, isJSONRPCResultResponse, isSpecType } from '@modelcontextprotocol/server';
import { GameStateSerializer } from '@suuudokuuu/encoder';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { GRID_CELL_COUNT } from '@suuudokuuu/solver-core';
import * as Effect from 'effect/Effect';
import * as Schema from 'effect/Schema';

import { isString } from '@rnw-community/shared';

import { fetch } from '../src/index.js';

import contract from './fixtures/contract.json' with { type: 'json' };

import type { CallToolResult } from '@modelcontextprotocol/server';

const endpoint = 'https://www.suuudokuuu.com/mcp';
const protocolVersion = '2025-11-25';
const boardUri = 'ui://suuudokuuu/board.html';
const puzzle = '53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79';
const solution = '534678912672195348198342567859761423426853791713924856961537284287419635345286179';
const ok = 200;
const noContent = 204;
const methodNotAllowed = 405;
const gridPattern = /^[.1-9]{81}$/u;
const record = Schema.decodeUnknownSync(Schema.Record(Schema.String, Schema.Unknown));

const requireType = <Value>(matches: (value: unknown) => value is Value, value: unknown): Value =>
    matches(value) ? value : expect.unreachable(`Unexpected MCP response: ${JSON.stringify(value).slice(0, 1000)}`);

const rpc = (method: string, params: object = {}) =>
    Effect.promise(async () => {
        const response = await fetch(
            new Request(endpoint, {
                method: 'POST',
                headers: {
                    Accept: 'application/json, text/event-stream',
                    'Content-Type': 'application/json',
                    'MCP-Protocol-Version': protocolVersion
                },
                body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params })
            })
        );
        const message = requireType(isJSONRPCResultResponse, deserializeMessage(await response.text()));
        expect(response.status).toBe(ok);
        expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*');
        expect(response.headers.get('MCP-Session-Id')).toBeNull();
        expect(message.id).toBe(1);

        return message.result;
    });

const callTool = (name: string, args: object = {}) =>
    rpc('tools/call', { name, arguments: args }).pipe(
        Effect.map(result => {
            const toolResult = requireType(isCallToolResult, result);

            return { ...toolResult, structuredContent: record(toolResult.structuredContent ?? {}) };
        })
    );

const assertPuzzleResult = ({ content, structuredContent, _meta: metadata }: CallToolResult) => {
    const { puzzle: rawGrid, playUrl: rawPlayUrl, rating } = record(structuredContent);
    const { solution: rawSolution } = metadata ?? {};
    const grid = requireType(isString, rawGrid);
    const playUrl = requireType(isString, rawPlayUrl);
    const widgetSolution = requireType(isString, rawSolution);
    expect(grid).toMatch(gridPattern);
    expect(rating).toBeNumber();
    expect(playUrl).toMatch(/^https:\/\/www\.suuudokuuu\.com\/shared\//u);
    expect(new GameStateSerializer().decodeState(playUrl.split('/').at(-1) ?? '').field).toBe(grid);
    expect(widgetSolution).toMatch(/^[1-9]{81}$/u);
    expect(JSON.stringify({ content, structuredContent })).not.toContain(widgetSolution);
};

it.effect('initializes without a session', () =>
    Effect.gen(function* () {
        const response = yield* rpc('initialize', {
            protocolVersion,
            capabilities: {},
            clientInfo: { name: 'Suuudokuuu tests', version: '1' }
        });

        const result = requireType(isSpecType.InitializeResult, response);
        expect(result.protocolVersion).toBe(protocolVersion);
        expect(result.serverInfo).toEqual<unknown>(
            expect.objectContaining({ name: 'suuudokuuu', title: 'Suuudokuuu', websiteUrl: 'https://www.suuudokuuu.com' })
        );
        expect(result.serverInfo.icons?.[0]?.src ?? '').toMatch(/^data:image\/png;base64,/u);
        expect(result.capabilities).toHaveProperty(['tools']);
        expect(result.capabilities).toHaveProperty(['resources']);
        expect(result.instructions ?? '').toContain('Sudoku');
    })
);

it.effect('lists five read-only tools and links only the board tools to the widget', () =>
    Effect.gen(function* () {
        const result = requireType(isSpecType.ListToolsResult, yield* rpc('tools/list'));

        const toolNames = result.tools.map(tool => tool.name);
        toolNames.sort();
        expect(toolNames).toStrictEqual(['daily_sudoku', 'new_sudoku', 'next_hint', 'play_sudoku', 'solve_sudoku']);

        for (const { title, annotations, inputSchema, outputSchema, name, _meta: metadata } of result.tools) {
            const { type } = outputSchema ?? {};
            const { ui, 'ui/resourceUri': toolUri } = metadata ?? {};
            const resourceUri = ['new_sudoku', 'daily_sudoku', 'play_sudoku'].includes(name) ? boardUri : undefined;
            expect(title ?? '').not.toHaveLength(0);
            expect(annotations).toStrictEqual({ readOnlyHint: true, destructiveHint: false, openWorldHint: false });
            expect(inputSchema.type).toBe('object');
            expect(type).toBe('object');
            expect(toolUri).toBe(resourceUri);

            if (resourceUri !== undefined) {
                expect(ui).toStrictEqual({ resourceUri });
            }
        }
    })
);

it.effect('keeps the published tool schemas and results', () =>
    Effect.gen(function* () {
        expect(yield* rpc('tools/list')).toStrictEqual({ tools: contract.tools });

        for (const { name, arguments: toolArguments, result } of contract.calls) {
            expect(yield* rpc('tools/call', { name, arguments: toolArguments })).toStrictEqual(result);
        }
    })
);

it.effect('forges a default Medium puzzle and keeps the solution in widget metadata', () =>
    Effect.gen(function* () {
        const result = yield* callTool('new_sudoku');

        assertPuzzleResult(result);
        const { difficulty } = result.structuredContent;
        expect(difficulty).toBe(DifficultyEnum.Medium);
    })
);

it.effect('returns a dated daily puzzle with its solution in widget metadata', () =>
    Effect.gen(function* () {
        const result = yield* callTool('daily_sudoku');
        const { date, difficulty } = result.structuredContent;

        assertPuzzleResult(result);
        expect(requireType(isString, date)).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
        expect(Object.values(DifficultyEnum).some(tier => tier === difficulty)).toBe(true);
    })
);

it.effect('opens a given grid on the board with its rating, derived difficulty, and hidden solution', () =>
    Effect.gen(function* () {
        const result = yield* callTool('play_sudoku', { puzzle });
        const chosen = yield* callTool('play_sudoku', { puzzle, difficulty: DifficultyEnum.Hard });

        const { _meta: metadata, structuredContent } = result;
        const { difficulty } = structuredContent;

        assertPuzzleResult(result);
        expect(structuredContent).toEqual<unknown>(expect.objectContaining({ puzzle }));
        expect(metadata).toEqual<unknown>(expect.objectContaining({ solution }));
        expect(Object.values(DifficultyEnum).some(tier => tier === difficulty)).toBe(true);
        expect(chosen.structuredContent).toEqual<unknown>(expect.objectContaining({ difficulty: DifficultyEnum.Hard }));
        expect(JSON.stringify(result.content)).toContain('do not redraw the grid');
        expect(JSON.stringify(chosen.content)).toContain('invite the player to ask for a hint');
        expect(JSON.stringify(chosen.content)).not.toContain(DifficultyEnum.Hard);
    })
);

it.effect('refuses to open an ambiguous grid on the board', () =>
    Effect.gen(function* () {
        const result = yield* callTool('play_sudoku', { puzzle: `.${puzzle.slice(1, 40)}`.padEnd(GRID_CELL_COUNT, '.') });

        expect(result.isError).toBe(true);
        expect(JSON.stringify(result.content)).toContain('more than one solution');
    })
);

it.effect('solves a unique grid and links to the original puzzle', () =>
    Effect.gen(function* () {
        const result = yield* callTool('solve_sudoku', { puzzle });
        const { playUrl: rawPlayUrl, rating } = result.structuredContent;
        const playUrl = requireType(isString, rawPlayUrl);

        expect(result.structuredContent).toEqual<unknown>(expect.objectContaining({ isValid: true, hasUniqueSolution: true, solution }));
        expect(rating).toBeNumber();
        expect(JSON.stringify(result.content)).not.toContain('ask for a hint');
        expect(new GameStateSerializer().decodeState(playUrl.split('/').at(-1) ?? '').field).toBe(puzzle);
    })
);

it.effect('reports unparseable, contradictory, and ambiguous grids', () =>
    Effect.gen(function* () {
        const unparseable = yield* callTool('solve_sudoku', { puzzle: '75 cells' });
        const contradiction = yield* callTool('solve_sudoku', { puzzle: `55${puzzle.slice(2)}` });
        const ambiguous = yield* callTool('solve_sudoku', { puzzle: '.'.repeat(GRID_CELL_COUNT) });
        const oversized = yield* callTool('solve_sudoku', { puzzle: `${' '.repeat(GRID_CELL_COUNT * GRID_CELL_COUNT)}${puzzle}` });

        expect(unparseable.isError).toBe(true);
        expect(JSON.stringify(unparseable.content)).toContain('81 cells');
        expect(contradiction.structuredContent).toStrictEqual({ isValid: false, hasUniqueSolution: false });
        expect(ambiguous.structuredContent).toStrictEqual({ isValid: true, hasUniqueSolution: false });
        expect(oversized.isError).toBe(true);
    })
);

it.effect('explains a logical move and respects the current grid', () =>
    Effect.gen(function* () {
        const result = yield* callTool('next_hint', { puzzle });
        const complete = yield* callTool('next_hint', { puzzle, progress: solution.match(/.{9}/gu)?.join('\n') });
        const changedClues = yield* callTool('next_hint', { puzzle, progress: `1${solution.slice(1)}` });

        expect(result.structuredContent).toEqual<unknown>(
            expect.objectContaining({ technique: 'Naked Single', targets: [{ cell: 'r5c5', digit: 5 }] })
        );
        expect(JSON.stringify(result.content)).toContain('Place 5 at r5c5');
        expect(complete.structuredContent).toStrictEqual({ steps: [], explanation: 'The grid is complete.' });
        expect(changedClues.isError).toBe(true);
    })
);

it.effect('explains a placement reached through a candidate elimination', () =>
    Effect.gen(function* () {
        const eliminationPuzzle = '.3.1.......17..63.5..623..1...2...13..38.1..61..3.48..357986142894512367.1.437.8.';
        const result = yield* callTool('next_hint', { puzzle: eliminationPuzzle });
        const { technique, steps, targets } = result.structuredContent;

        expect(steps).toStrictEqual([
            {
                technique: 'Pointing Pair',
                kind: 'elimination',
                targets: [
                    { cell: 'r1c1', digit: 2 },
                    { cell: 'r1c3', digit: 2 }
                ]
            },
            {
                technique: 'Pointing Pair',
                kind: 'elimination',
                targets: [
                    { cell: 'r1c7', digit: 4 },
                    { cell: 'r3c7', digit: 4 }
                ]
            },
            { technique: 'Hidden Single', kind: 'placement', targets: [{ cell: 'r3c2', digit: 4 }] }
        ]);
        expect(technique).toBe('Hidden Single');
        expect(targets).toStrictEqual([{ cell: 'r3c2', digit: 4 }]);
        expect(JSON.stringify(result.content)).toContain('Place 4 at r3c2 using Hidden Single');
        expect(JSON.stringify(result.content)).toContain('Pointing Pair rules out 4 at r1c7');
    })
);

it.effect('returns a self-contained board with the resource metadata', () =>
    Effect.gen(function* () {
        const result = requireType(isSpecType.ReadResourceResult, yield* rpc('resources/read', { uri: boardUri }));
        const resource = requireType(isSpecType.TextResourceContents, result.contents[0]);

        expect(resource.uri).toBe(boardUri);
        expect(resource.mimeType).toBe(RESOURCE_MIME_TYPE);
        expect(resource.text).toMatch(/^<!doctype html>.*<style>[\s\S]+<script>[\s\S]+<\/script>/u);
        const { _meta: metadata } = resource;
        expect(metadata).toStrictEqual({
            ui: { prefersBorder: true, csp: { connectDomains: [], resourceDomains: [] } },
            'openai/widgetDescription': requireType(isString, metadata?.['openai/widgetDescription']),
            'openai/widgetPrefersBorder': true,
            'openai/widgetDomain': 'https://www.suuudokuuu.com',
            'openai/widgetCSP': { redirect_domains: ['https://www.suuudokuuu.com'] }
        });
    })
);

it.effect('supports preflight and rejects GET and DELETE', () =>
    Effect.gen(function* () {
        const preflight = yield* Effect.promise(() => fetch(new Request(endpoint, { method: 'OPTIONS' })));
        const get = yield* Effect.promise(() => fetch(new Request(endpoint)));
        const deleteResponse = yield* Effect.promise(() => fetch(new Request(endpoint, { method: 'DELETE' })));

        expect(preflight.status).toBe(noContent);
        expect(preflight.headers.get('Access-Control-Allow-Origin')).toBe('*');
        expect(preflight.headers.get('Access-Control-Allow-Methods')).toBe('POST, OPTIONS');
        expect(get.status).toBe(methodNotAllowed);
        expect(get.headers.get('Allow')).toBe('POST, OPTIONS');
        expect(deleteResponse.status).toBe(methodNotAllowed);
    })
);
