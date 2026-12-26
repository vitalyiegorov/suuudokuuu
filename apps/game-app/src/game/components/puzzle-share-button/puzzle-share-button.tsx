import { SharedPayloadKindEnum } from '@suuudokuuu/encoder';

import { ShareIconConstant } from '../../../@generic/constant/share-icon.constant.ts';
import { AppLinkButton } from '../../../chrome/component/app-link-button.component.tsx';
import { useShareGameState } from '../../hooks/use-share-game-state/use-share-game-state.hook.ts';

import type { CurrentRunType } from '@suuudokuuu/progress';

interface Props {
    readonly gameState: CurrentRunType;
    readonly testID?: string;
    readonly text: string;
}

export const PuzzleShareButton = ({ gameState, testID, text }: Props) => {
    const handlePress = useShareGameState(SharedPayloadKindEnum.Puzzle, gameState);

    return <AppLinkButton icon={ShareIconConstant} onPress={handlePress} testID={testID} text={text} />;
};
