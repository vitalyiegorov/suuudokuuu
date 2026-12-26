import type { HintLevelEnum } from '../../step-script/enum/hint-level.enum';

export interface HintPageInterface {
    readonly hintLevel: HintLevelEnum;
    readonly stepIndex: number;
    readonly revealedImplicationCount: number;
}
