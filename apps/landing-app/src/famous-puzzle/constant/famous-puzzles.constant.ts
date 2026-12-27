import type { FamousPuzzleInterface } from '../interface/famous-puzzle.interface.ts';

export const FAMOUS_PUZZLES = {
    AI_ESCARGOT: {
        name: 'AI Escargot',
        fileName: 'ai-escargot',
        givens: '100007090030020008009600500005300900010080002600004000300000010040000007007000300'
    },
    EASTER_MONSTER: {
        name: 'Easter Monster',
        fileName: 'easter-monster',
        givens: '100000002090400050006000700050903000000070000000850040700000600030009080002000001'
    },
    GOLDEN_NUGGET: {
        name: 'Golden Nugget',
        fileName: 'golden-nugget',
        givens: '000000039000001005003050800008090006070002000100400000009080050020000600400700000'
    },
    PLATINUM_BLONDE: {
        name: 'Platinum Blonde',
        fileName: 'platinum-blonde',
        givens: '000000012000000003002300400001800005060070800000009000008500000900040500470006000'
    },
    EVEREST: {
        name: 'Everest',
        fileName: 'everest',
        givens: '800000000003600000070090200050007000000045700000100030001000068008500010090000400'
    },
    KOLK: {
        name: 'Kolk',
        fileName: 'kolk',
        givens: '120300000400000300003050000004200500000080009060005070001500200000090060000007008'
    },
    SILVER_PLATE: {
        name: 'Silver Plate',
        fileName: 'silver-plate',
        givens: '100000007020400060003000500090040000000062040000900800005000003060200080700001000'
    }
} as const satisfies Record<string, FamousPuzzleInterface>;
