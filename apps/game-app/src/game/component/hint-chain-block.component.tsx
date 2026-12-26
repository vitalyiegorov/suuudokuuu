import { View } from 'react-native';

import { isNotEmptyString } from '@rnw-community/shared';

import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { HintChainBlocksStyles as styles } from '../style/hint-chain-blocks.style.ts';
import { gameGetCellName } from '../util/game-get-cell-name.util.ts';

import type { ChainCandidateInterface } from '@suuudokuuu/techniques';
import type { StyleProp, ViewStyle } from 'react-native';

interface Props {
    readonly candidate: Pick<ChainCandidateInterface, 'cell' | 'value'>;
    readonly operator?: '=' | '≠';
    readonly style?: StyleProp<ViewStyle>;
    readonly children?: string | null;
}

export const HintChainBlock = ({ candidate, operator = '=', style, children }: Props) => {
    const blockStyles = [styles.block, style];
    const label = `${gameGetCellName(candidate.cell)} ${operator} ${candidate.value}`;
    const hasArrow = isNotEmptyString(children);

    return (
        <View style={styles.link}>
            {hasArrow ? <BlackText style={styles.arrow}>{children}</BlackText> : null}
            <View style={blockStyles}>
                <BlackText style={styles.blockText}>{label}</BlackText>
            </View>
        </View>
    );
};
