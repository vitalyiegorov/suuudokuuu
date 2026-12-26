import { DifficultyEnum } from '@suuudokuuu/generator';

import { buildDifficultyPageTitle } from '../../../../difficulty/utils/build-difficulty-page-title.util.ts';

import type { PageMetadataInterface } from '../../../../seo/interfaces/page-metadata.interface.ts';

export const infinitySudokuPageMetadata: PageMetadataInterface = {
    path: '/sudoku/infinity',
    title: buildDifficultyPageTitle(DifficultyEnum.Infinity),
    headline: 'Infinity Sudoku: The World’s Hardest Puzzles',
    metaTitle: 'Infinity Sudoku — Play the World’s Hardest Sudoku Free',
    metaDescription:
        'Play the hardest sudoku puzzles ever published, from Everest and Platinum Blonde to AI Escargot, free and ad-free in the Infinity tier.',
    publishedAt: '2026-10-06T00:00:00.000Z',
    updatedAt: '2026-10-14T00:00:00.000Z',
    changeFrequency: 'weekly',
    priority: 0.8,
    translations: {
        ar: {
            title: 'سودوكو لانهاية',
            headline: 'سودوكو لانهاية: أصعب ألغاز العالم',
            metaTitle: 'سودوكو لانهاية — العب أصعب سودوكو في العالم مجانا',
            metaDescription:
                'العب أصعب ألغاز سودوكو نُشرت على الإطلاق، من Everest وPlatinum Blonde إلى AI Escargot، مجانا وبلا إعلانات في مستوى لانهاية.'
        },
        bn: {
            title: 'অসীম সুডোকু',
            headline: 'অসীম সুডোকু: বিশ্বের সবচেয়ে কঠিন ধাঁধা',
            metaTitle: 'অসীম সুডোকু: বিশ্বের সবচেয়ে কঠিন সুডোকু ফ্রি খেলুন',
            metaDescription:
                'Everest, Platinum Blonde থেকে AI Escargot পর্যন্ত এ পর্যন্ত প্রকাশিত সবচেয়ে কঠিন সুডোকু ধাঁধা খেলুন অসীম স্তরে, বিনামূল্যে ও বিজ্ঞাপন ছাড়াই।'
        },
        de: {
            title: 'Sudoku Unendlich',
            headline: 'Sudoku Unendlich: die schwersten Rätsel der Welt',
            metaTitle: 'Schwerstes Sudoku der Welt – Unendlich kostenlos',
            metaDescription:
                'Spiele die schwersten je veröffentlichten Sudoku-Rätsel, von Everest und Platinum Blonde bis AI Escargot, kostenlos und ohne Werbung in der Stufe Unendlich.'
        },
        es: {
            title: 'Sudoku infinito',
            headline: 'Sudoku Infinito: los sudokus más difíciles del mundo',
            metaTitle: 'Los sudokus más difíciles del mundo: juega gratis',
            metaDescription:
                'Juega a los sudokus más difíciles jamás publicados, de Everest y Platinum Blonde a AI Escargot, gratis y sin anuncios en el nivel Infinito.'
        },
        fr: {
            title: 'Sudoku Infini',
            headline: 'Sudoku Infini : les grilles les plus difficiles du monde',
            metaTitle: 'Sudoku Infini : les grilles les plus difficiles au monde',
            metaDescription:
                'Jouez gratuitement et sans pub aux sudokus les plus difficiles jamais publiés, d’Everest et Platinum Blonde à AI Escargot, dans le niveau Infini.'
        },
        hi: {
            title: 'अनंत सुडोकू',
            headline: 'अनंत सुडोकू: दुनिया की सबसे कठिन पहेलियाँ',
            metaTitle: 'अनंत सुडोकू — दुनिया का सबसे कठिन सुडोकू फ्री खेलें',
            metaDescription:
                'अब तक प्रकाशित सबसे कठिन सुडोकू पहेलियाँ खेलें, Everest और Platinum Blonde से लेकर AI Escargot तक, अनंत स्तर में मुफ़्त और बिना विज्ञापन।'
        },
        id: {
            title: 'Sudoku Tak Terhingga',
            headline: 'Sudoku Tak Terhingga: Sudoku Tersulit di Dunia',
            metaTitle: 'Sudoku Tersulit di Dunia: Main Gratis (Tak Terhingga)',
            metaDescription:
                'Main sudoku tersulit yang pernah dipublikasikan, dari Everest dan Platinum Blonde sampai AI Escargot, gratis dan tanpa iklan di tingkat Tak Terhingga.'
        },
        'pt-BR': {
            title: 'Sudoku Infinito',
            headline: 'Sudoku Infinito: os Sudokus Mais Difíceis do Mundo',
            metaTitle: 'Sudoku mais difícil do mundo: jogar o Infinito grátis',
            metaDescription:
                'Jogue os sudokus mais difíceis já publicados, do Everest e Platinum Blonde ao AI Escargot, de graça e sem anúncios no nível Infinito.'
        },
        sv: {
            title: 'Oändlighet-sudoku',
            headline: 'Världens svåraste sudoku – nivån Oändlighet',
            metaTitle: 'Världens svåraste sudoku – spela gratis online',
            metaDescription:
                'Spela de svåraste sudokuna som någonsin publicerats, från Everest och Platinum Blonde till AI Escargot, gratis och utan reklam på nivån Oändlighet.'
        },
        uk: {
            title: 'Судоку «Нескінченність»',
            headline: 'Судоку «Нескінченність»: найскладніші головоломки світу',
            metaTitle: 'Найскладніші судоку світу — грати безкоштовно',
            metaDescription:
                'Грайте в найскладніші судоку з будь-коли опублікованих, від Everest і Platinum Blonde до AI Escargot, безкоштовно й без реклами на рівні «Нескінченність».'
        },
        ur: {
            title: 'لامحدود سوڈوکو',
            headline: 'لامحدود سوڈوکو: دنیا کے سب سے مشکل پزلز',
            metaTitle: 'دنیا کا مشکل ترین سوڈوکو — لامحدود درجے میں مفت کھیلیں',
            metaDescription:
                'اب تک شائع ہونے والے سب سے مشکل سوڈوکو پزلز، Everest اور Platinum Blonde سے لے کر AI Escargot تک، لامحدود درجے میں مفت اور بغیر اشتہارات کے کھیلیں۔'
        },
        zh: {
            title: '无限数独',
            headline: '无限数独：世界最难数独',
            metaTitle: '世界最难数独：免费在线玩无限数独',
            metaDescription: '免费无广告玩史上公开发表的最难数独，从 Everest、Platinum Blonde 到 AI Escargot，尽在无限档。'
        }
    }
};
