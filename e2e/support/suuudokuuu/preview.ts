import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

import type { Ctx } from './core.ts';

interface Tap {
    readonly endSeconds: number;
    readonly xPoints: number;
    readonly yPoints: number;
}

const PREVIEW_HOLD_MS = 2_400;

const PREVIEW_TAPS = [
    'CellSelectors.Cell.8-8',
    'AvailableValueItemSelectors.Button.2',
    'CellSelectors.Cell.8-4',
    'AvailableValueItemSelectors.Button.5',
    'InputModeButtonSelectors.Root',
    'CellSelectors.Cell.1-3',
    'CandidateInputItemSelectors.Button.3',
    'CandidateInputItemSelectors.Button.9',
    'CandidateInputItemSelectors.Button.9',
    'CandidateInputItemSelectors.Button.4',
    'CellSelectors.Cell.3-6',
    'CandidateInputItemSelectors.Button.1',
    'CandidateInputItemSelectors.Button.2',
    'InputModeButtonSelectors.Root',
    'HintButtonSelectors.Root',
    'HintPanelSelectors.NextButton',
    'HintPanelSelectors.NextButton',
    'HintPanelSelectors.NextButton',
    'HintPanelSelectors.ApplyButton',
    'CellSelectors.Cell.0-1',
    'AvailableValueItemSelectors.Button.4'
];

async function tapAndHold(ctx: Ctx, id: string): Promise<Tap> {
    const target = ctx.screen.getByTestId(id).first();
    const box = await target.boundingBox();
    if (box === null) {
        throw new Error(`${id} has no box`);
    }
    await target.tap();
    const endSeconds = Date.now() / 1_000;
    await sleep(PREVIEW_HOLD_MS);

    return { endSeconds, xPoints: box.x + box.width / 2, yPoints: box.y + box.height / 2 };
}

export async function recordPreview(ctx: Ctx, path: string): Promise<void> {
    const taps: Tap[] = [];
    await ctx.app.startRecording({ name: 'app-preview' });
    await sleep(PREVIEW_HOLD_MS);
    for (const id of PREVIEW_TAPS) {
        taps.push(await tapAndHold(ctx, id));
    }
    const [video] = await ctx.app.stopRecording();
    if (!('path' in video)) {
        throw new Error(`the preview recording is a link (${video.url}), not a file`);
    }
    mkdirSync(dirname(path), { recursive: true });
    copyFileSync(video.path, path.replace(/\.png$/u, '.mp4'));
    writeFileSync(path.replace(/\.png$/u, '.taps.json'), JSON.stringify(taps));
}
