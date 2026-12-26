import { emptyFn } from '@rnw-community/shared';

import { WidgetIconEnum } from '../../enums/widget-icon.enum.ts';
import { WidgetIcon } from '../widget-icon/widget-icon.tsx';

import type { App, McpUiDisplayMode } from '@modelcontextprotocol/ext-apps';

interface Props {
    readonly app: App;
    readonly displayMode: McpUiDisplayMode;
}

export const DisplayModeButton = ({ app, displayMode }: Props) => {
    const isFullscreen = displayMode === 'fullscreen';
    const label = isFullscreen ? 'Exit full screen' : 'Play full screen';
    const icon = isFullscreen ? WidgetIconEnum.COLLAPSE : WidgetIconEnum.EXPAND;

    const handleToggle = () => {
        app.requestDisplayMode({ mode: isFullscreen ? 'inline' : 'fullscreen' }).catch(emptyFn);
    };

    return (
        <button aria-label={label} className="icon-button" onClick={handleToggle} title={label} type="button">
            <WidgetIcon icon={icon} />
        </button>
    );
};
