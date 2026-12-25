import { TimelineEventKindEnum } from '../../@generic/enum/timeline-event-kind.enum';

import type { TimelineEventInterface } from '../../@generic/interface/timeline-event.interface';

export const writeCellCharsToField = (
    field: string,
    events: TimelineEventInterface[],
    getCellChar: (event: Extract<TimelineEventInterface, { readonly kind: TimelineEventKindEnum.Cell }>) => string
): string => {
    const chars = field.split('');

    for (const event of events) {
        if (event.kind === TimelineEventKindEnum.Cell) {
            chars[event.cellIndex] = getCellChar(event);
        }
    }

    return chars.join('');
};
