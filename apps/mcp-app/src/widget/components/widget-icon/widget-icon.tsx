import { WidgetIconEnum } from '../../enums/widget-icon.enum.ts';

const iconPaths: Readonly<Record<WidgetIconEnum, string>> = {
    [WidgetIconEnum.NOTES]: 'M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4',
    [WidgetIconEnum.ERASE]: 'M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-7-7 7-7Zm3 4 6 6m0-6-6 6',
    [WidgetIconEnum.UNDO]: 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
    [WidgetIconEnum.REDO]: 'M15 14l5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13',
    [WidgetIconEnum.HINT]:
        'M9 18h6m-5 3h4m-5-6c0-1-.5-1.6-1.2-2.3A5.7 5.7 0 0 1 6 8.5a6 6 0 0 1 12 0c0 1.7-.7 3.1-1.8 4.2-.7.7-1.2 1.3-1.2 2.3',
    [WidgetIconEnum.MORE]: 'M5 12h.01M12 12h.01M19 12h.01',
    [WidgetIconEnum.EXPAND]: 'M15 4h5v5M9 20H4v-5M20 4l-6 6M4 20l6-6',
    [WidgetIconEnum.COLLAPSE]: 'M14 10h6M14 10V4M10 14H4M10 14v6M14 10l6-6M10 14l-6 6',
    [WidgetIconEnum.TIMER]: 'M12 8v5l3 2M9 2h6M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z',
    [WidgetIconEnum.MISTAKE]: 'M10.3 4.5a2 2 0 0 1 3.4 0l7.8 13.2a2 2 0 0 1-1.7 3H4.2a2 2 0 0 1-1.7-3ZM12 9v4M12 17h.01',
    [WidgetIconEnum.EXTERNAL]: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
    [WidgetIconEnum.CALENDAR]: 'M8 3v4M16 3v4M4 10h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
    [WidgetIconEnum.CLOSE]: 'M6 6l12 12M18 6 6 18',
    [WidgetIconEnum.BACK]: 'M15 18l-6-6 6-6',
    [WidgetIconEnum.NEXT]: 'M9 18l6-6-6-6',
    [WidgetIconEnum.CHECK]: 'M5 12.5 10 17.5 19 7',
    [WidgetIconEnum.SHARE]: 'M12 15V3M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5',
    [WidgetIconEnum.ALERT]: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 7v6M12 17h.01'
};

interface Props {
    readonly icon: WidgetIconEnum;
}

export const WidgetIcon = ({ icon }: Props) => {
    const pathLength = icon === WidgetIconEnum.CHECK ? { pathLength: 1 } : {};

    return (
        <svg aria-hidden="true" className="widget-icon" data-icon={icon} fill="none" focusable="false" viewBox="0 0 24 24">
            <path d={iconPaths[icon]} {...pathLength} />
        </svg>
    );
};
