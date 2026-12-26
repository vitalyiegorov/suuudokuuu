import { WidgetIconEnum } from '../../enums/widget-icon.enum';
import { WidgetIcon } from '../widget-icon/widget-icon';

export const ScrollCue = () => (
    <div aria-hidden="true" className="game__scroll-cue">
        <WidgetIcon icon={WidgetIconEnum.BACK} />
    </div>
);
