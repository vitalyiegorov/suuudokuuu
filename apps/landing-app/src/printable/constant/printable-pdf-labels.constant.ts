import { DifficultyEnum } from '@suuudokuuu/generator';

import { SITE_ORIGIN } from '../../@generic/constant/site-origin.constant.ts';
import { buildDifficultyPageTitle } from '../../difficulty/util/build-difficulty-page-title.util.ts';

import type { DEFAULT_LOCALE } from '../../i18n/constant/default-locale.constant.ts';
import type { LocaleType } from '../../i18n/type/locale.type.ts';
import type { PrintablePdfLabelsInterface } from '../interface/printable-pdf-labels.interface.ts';

export const PRINTABLE_PDF_LABELS: Readonly<
    Record<typeof DEFAULT_LOCALE, PrintablePdfLabelsInterface> & Partial<Record<LocaleType, PrintablePdfLabelsInterface>>
> = {
    en: {
        bookletNames: {
            [DifficultyEnum.Newbie]: buildDifficultyPageTitle(DifficultyEnum.Newbie),
            [DifficultyEnum.Easy]: buildDifficultyPageTitle(DifficultyEnum.Easy),
            [DifficultyEnum.Medium]: buildDifficultyPageTitle(DifficultyEnum.Medium),
            [DifficultyEnum.Hard]: buildDifficultyPageTitle(DifficultyEnum.Hard),
            [DifficultyEnum.Nightmare]: buildDifficultyPageTitle(DifficultyEnum.Nightmare),
            [DifficultyEnum.Hell]: buildDifficultyPageTitle(DifficultyEnum.Hell),
            [DifficultyEnum.Infinity]: buildDifficultyPageTitle(DifficultyEnum.Infinity)
        },
        puzzlesHeading: 'Puzzles',
        solutionsHeading: 'Solutions',
        puzzleLabel: 'Puzzle',
        solutionLabel: 'Solution',
        documentTitle: bookletName => `${bookletName} — Printable Puzzle Booklet`,
        puzzleCountLine: puzzleCount => `${puzzleCount} free printable puzzles with solutions`,
        pageCountLine: (pageCount, puzzlesPerPage) => `${pageCount}-page PDF, US Letter, ${puzzlesPerPage} puzzles per page`,
        playMoreLine: `Play more at ${SITE_ORIGIN}`
    },
    ar: {
        bookletNames: {
            [DifficultyEnum.Newbie]: 'سودوكو مبتدئ',
            [DifficultyEnum.Easy]: 'سودوكو سهل',
            [DifficultyEnum.Medium]: 'سودوكو متوسط',
            [DifficultyEnum.Hard]: 'سودوكو صعب',
            [DifficultyEnum.Nightmare]: 'سودوكو كابوس',
            [DifficultyEnum.Hell]: 'سودوكو جحيم',
            [DifficultyEnum.Infinity]: 'سودوكو لانهاية'
        },
        puzzlesHeading: 'الألغاز',
        solutionsHeading: 'الحلول',
        puzzleLabel: 'اللغز',
        solutionLabel: 'الحل',
        documentTitle: bookletName => `${bookletName}: كتيّب ألغاز للطباعة`,
        puzzleCountLine: puzzleCount => `${puzzleCount} لغزا مجانيا للطباعة مع الحلول`,
        pageCountLine: (pageCount, puzzlesPerPage) => `ملف PDF من ${pageCount} صفحات، ورق US Letter، ${puzzlesPerPage} ألغاز في كل صفحة`,
        playMoreLine: `العب المزيد على ${SITE_ORIGIN}`
    },
    de: {
        bookletNames: {
            [DifficultyEnum.Newbie]: 'Sudoku Anfänger',
            [DifficultyEnum.Easy]: 'Sudoku Einfach',
            [DifficultyEnum.Medium]: 'Sudoku Mittelschwer',
            [DifficultyEnum.Hard]: 'Sudoku Schwer',
            [DifficultyEnum.Nightmare]: 'Sudoku Albtraum',
            [DifficultyEnum.Hell]: 'Sudoku Hölle',
            [DifficultyEnum.Infinity]: 'Sudoku Unendlich'
        },
        puzzlesHeading: 'Rätsel',
        solutionsHeading: 'Lösungen',
        puzzleLabel: 'Rätsel',
        solutionLabel: 'Lösung',
        documentTitle: bookletName => `${bookletName}: Rätselheft zum Ausdrucken`,
        puzzleCountLine: puzzleCount => `${puzzleCount} kostenlose Sudokus zum Ausdrucken, mit Lösungen`,
        pageCountLine: (pageCount, puzzlesPerPage) => `PDF mit ${pageCount} Seiten, US-Letter, ${puzzlesPerPage} Rätsel pro Seite`,
        playMoreLine: `Mehr Sudoku auf ${SITE_ORIGIN}`
    },
    es: {
        bookletNames: {
            [DifficultyEnum.Newbie]: 'Sudoku Novato',
            [DifficultyEnum.Easy]: 'Sudoku Fácil',
            [DifficultyEnum.Medium]: 'Sudoku Intermedio',
            [DifficultyEnum.Hard]: 'Sudoku Difícil',
            [DifficultyEnum.Nightmare]: 'Sudoku Pesadilla',
            [DifficultyEnum.Hell]: 'Sudoku Infierno',
            [DifficultyEnum.Infinity]: 'Sudoku Infinito'
        },
        puzzlesHeading: 'Sudokus',
        solutionsHeading: 'Soluciones',
        puzzleLabel: 'Sudoku',
        solutionLabel: 'Solución',
        documentTitle: bookletName => `${bookletName}: cuadernillo para imprimir`,
        puzzleCountLine: puzzleCount => `${puzzleCount} sudokus gratis para imprimir, con soluciones`,
        pageCountLine: (pageCount, puzzlesPerPage) => `PDF de ${pageCount} páginas, tamaño carta, ${puzzlesPerPage} sudokus por página`,
        playMoreLine: `Juega más en ${SITE_ORIGIN}`
    },
    fr: {
        bookletNames: {
            [DifficultyEnum.Newbie]: 'Sudoku Novice',
            [DifficultyEnum.Easy]: 'Sudoku Facile',
            [DifficultyEnum.Medium]: 'Sudoku Moyen',
            [DifficultyEnum.Hard]: 'Sudoku Difficile',
            [DifficultyEnum.Nightmare]: 'Sudoku Cauchemar',
            [DifficultyEnum.Hell]: 'Sudoku Enfer',
            [DifficultyEnum.Infinity]: 'Sudoku Infini'
        },
        puzzlesHeading: 'Grilles',
        solutionsHeading: 'Solutions',
        puzzleLabel: 'Grille',
        solutionLabel: 'Solution',
        documentTitle: bookletName => `${bookletName} : cahier de grilles à imprimer`,
        puzzleCountLine: puzzleCount => `${puzzleCount} grilles gratuites à imprimer, avec les solutions`,
        pageCountLine: (pageCount, puzzlesPerPage) => `PDF de ${pageCount} pages, format US Letter, ${puzzlesPerPage} grilles par page`,
        playMoreLine: `Encore plus de grilles sur ${SITE_ORIGIN}`
    },
    id: {
        bookletNames: {
            [DifficultyEnum.Newbie]: 'Sudoku Pemula',
            [DifficultyEnum.Easy]: 'Sudoku Mudah',
            [DifficultyEnum.Medium]: 'Sudoku Sedang',
            [DifficultyEnum.Hard]: 'Sudoku Sulit',
            [DifficultyEnum.Nightmare]: 'Sudoku Mimpi Buruk',
            [DifficultyEnum.Hell]: 'Sudoku Neraka',
            [DifficultyEnum.Infinity]: 'Sudoku Tak Terhingga'
        },
        puzzlesHeading: 'Teka-teki',
        solutionsHeading: 'Solusi',
        puzzleLabel: 'Teka-teki',
        solutionLabel: 'Solusi',
        documentTitle: bookletName => `${bookletName}: buku teka-teki siap cetak`,
        puzzleCountLine: puzzleCount => `${puzzleCount} sudoku gratis siap cetak, lengkap dengan solusi`,
        pageCountLine: (pageCount, puzzlesPerPage) => `PDF ${pageCount} halaman, ukuran US Letter, ${puzzlesPerPage} teka-teki per halaman`,
        playMoreLine: `Main lebih banyak di ${SITE_ORIGIN}`
    },
    'pt-BR': {
        bookletNames: {
            [DifficultyEnum.Newbie]: 'Sudoku Iniciante',
            [DifficultyEnum.Easy]: 'Sudoku Fácil',
            [DifficultyEnum.Medium]: 'Sudoku Médio',
            [DifficultyEnum.Hard]: 'Sudoku Difícil',
            [DifficultyEnum.Nightmare]: 'Sudoku Pesadelo',
            [DifficultyEnum.Hell]: 'Sudoku Inferno',
            [DifficultyEnum.Infinity]: 'Sudoku Infinito'
        },
        puzzlesHeading: 'Jogos',
        solutionsHeading: 'Soluções',
        puzzleLabel: 'Jogo',
        solutionLabel: 'Solução',
        documentTitle: bookletName => `${bookletName}: caderno para imprimir`,
        puzzleCountLine: puzzleCount => `${puzzleCount} sudokus grátis para imprimir, com as soluções`,
        pageCountLine: (pageCount, puzzlesPerPage) => `PDF de ${pageCount} páginas, tamanho carta, ${puzzlesPerPage} jogos por página`,
        playMoreLine: `Jogue mais em ${SITE_ORIGIN}`
    },
    sv: {
        bookletNames: {
            [DifficultyEnum.Newbie]: 'Sudoku Nybörjare',
            [DifficultyEnum.Easy]: 'Sudoku Lätt',
            [DifficultyEnum.Medium]: 'Sudoku Medel',
            [DifficultyEnum.Hard]: 'Sudoku Svår',
            [DifficultyEnum.Nightmare]: 'Sudoku Mardröm',
            [DifficultyEnum.Hell]: 'Sudoku Helvete',
            [DifficultyEnum.Infinity]: 'Sudoku Oändlighet'
        },
        puzzlesHeading: 'Sudokun',
        solutionsHeading: 'Lösningar',
        puzzleLabel: 'Sudoku',
        solutionLabel: 'Lösning',
        documentTitle: bookletName => `${bookletName} – häfte att skriva ut`,
        puzzleCountLine: puzzleCount => `${puzzleCount} gratis sudokun att skriva ut, med lösningar`,
        pageCountLine: (pageCount, puzzlesPerPage) => `PDF på ${pageCount} sidor, US Letter, ${puzzlesPerPage} sudokun per sida`,
        playMoreLine: `Spela fler på ${SITE_ORIGIN}`
    },
    uk: {
        bookletNames: {
            [DifficultyEnum.Newbie]: 'Судоку «Новачок»',
            [DifficultyEnum.Easy]: 'Легке судоку',
            [DifficultyEnum.Medium]: 'Середнє судоку',
            [DifficultyEnum.Hard]: 'Важке судоку',
            [DifficultyEnum.Nightmare]: 'Судоку «Кошмар»',
            [DifficultyEnum.Hell]: 'Судоку «Пекло»',
            [DifficultyEnum.Infinity]: 'Судоку «Нескінченність»'
        },
        puzzlesHeading: 'Головоломки',
        solutionsHeading: 'Відповіді',
        puzzleLabel: 'Головоломка',
        solutionLabel: 'Відповідь',
        documentTitle: bookletName => `${bookletName}: збірка головоломок для друку`,
        puzzleCountLine: puzzleCount => `${puzzleCount} безкоштовних судоку для друку з відповідями`,
        pageCountLine: (pageCount, puzzlesPerPage) =>
            `PDF на ${pageCount} сторінок, US Letter, по ${puzzlesPerPage} головоломки на сторінці`,
        playMoreLine: `Грайте більше на ${SITE_ORIGIN}`
    }
};
