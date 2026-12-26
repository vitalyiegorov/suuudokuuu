import '@suuudokuuu/field-dom/styles.css';
import './board.css';
import { App, applyDocumentTheme, applyHostFonts, applyHostStyleVariables } from '@modelcontextprotocol/ext-apps';
import * as Effect from 'effect/Effect';
import * as Option from 'effect/Option';
import { createRoot } from 'react-dom/client';

import { isDefined } from '@rnw-community/shared';

import { SudokuWidget } from './components/sudoku-widget/sudoku-widget.tsx';
import { WidgetStatusEnum } from './enums/widget-status.enum.ts';
import { HostRequestError } from './errors/host-request.error.ts';
import { decodePuzzleResult } from './utils/decode-puzzle-result.util.ts';

import type { WidgetPuzzleInterface } from './interfaces/widget-puzzle.interface.ts';
import type { McpUiHostContext } from '@modelcontextprotocol/ext-apps';

const container = document.querySelector('#board');

if (isDefined(container)) {
    const root = createRoot(container);
    const app = new App({ name: 'Suuudokuuu', version: '2' }, {}, { autoResize: true });
    let status = WidgetStatusEnum.CONNECTING;
    let toolPuzzle: WidgetPuzzleInterface | null = null;
    let resultCount = 0;
    let hostContext: McpUiHostContext = {};

    const render = () => {
        root.render(<SudokuWidget app={app} hostContext={hostContext} key={resultCount} status={status} toolPuzzle={toolPuzzle} />);
    };

    const applyHostContext = (context: McpUiHostContext) => {
        hostContext = { ...hostContext, ...context };
        if (isDefined(context.theme)) {
            applyDocumentTheme(context.theme);
        }
        if (isDefined(context.styles?.variables)) {
            applyHostStyleVariables(context.styles.variables);
        }
        if (isDefined(context.styles?.css?.fonts)) {
            applyHostFonts(context.styles.css.fonts);
        }
        document.documentElement.dataset['displayMode'] = hostContext.displayMode ?? 'inline';
        document.documentElement.dataset['platform'] = hostContext.platform ?? 'web';
        document.documentElement.style.setProperty('--safe-area-bottom', `${hostContext.safeAreaInsets?.bottom ?? 0}px`);
        render();
    };

    app.addEventListener('toolinput', () => {
        if (status === WidgetStatusEnum.CONNECTING) {
            status = WidgetStatusEnum.LOADING;
            render();
        }
    });

    app.addEventListener('toolresult', result => {
        const puzzle = decodePuzzleResult(result);
        toolPuzzle = Option.getOrNull(puzzle);
        status = Option.isSome(puzzle) ? WidgetStatusEnum.READY : WidgetStatusEnum.INVALID;
        resultCount += 1;
        render();
    });

    app.addEventListener('hostcontextchanged', applyHostContext);
    render();
    Effect.runFork(
        Effect.tryPromise({ try: () => app.connect(), catch: cause => HostRequestError.make({ cause }) }).pipe(
            Effect.match({
                onSuccess: () => {
                    status = status === WidgetStatusEnum.CONNECTING ? WidgetStatusEnum.LOADING : status;
                    applyHostContext(app.getHostContext() ?? {});
                },
                onFailure: () => {
                    status = WidgetStatusEnum.DISCONNECTED;
                    render();
                }
            })
        )
    );
}
