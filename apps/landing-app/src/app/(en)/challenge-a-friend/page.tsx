import Link from 'next/link';

import { SITE_NAME } from '../../../@generic/constant/site-name.constant.ts';
import { homePageMetadata } from '../../../home/metadata/home-page.metadata.ts';
import { sudokuReplayPageMetadata } from '../../../lesson/metadata/sudoku-replay-page.metadata.ts';
import { OpenInApp } from '../../../product/component/open-in-app.component.tsx';
import { challengeAFriendPageMetadata } from '../../../product/metadata/challenge-a-friend-page.metadata.ts';
import { trackYourProgressPageMetadata } from '../../../product/metadata/track-your-progress-page.metadata.ts';
import { sudokuDifficultyRatingPageMetadata } from '../../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts';
import { ArticleSchema } from '../../../seo/component/article-schema.component.tsx';
import { FaqPage } from '../../../seo/component/faq-page.component.tsx';
import { PageHeader } from '../../../seo/component/page-header.component.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';
import { TechniqueSummary } from '../../../technique/component/technique-summary.component.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(challengeAFriendPageMetadata);

const BREADCRUMBS = [{ label: 'Home', path: homePageMetadata.path }, { label: 'Challenge a friend' }];

const FAQ_ENTRIES = [
    {
        question: 'Does my friend need an account?',
        answer: <>No. The puzzle and your recorded run are encoded in the link itself, and {SITE_NAME} has no account system.</>
    },
    {
        question: 'Does my friend need the app?',
        answer: 'The link opens in the app when it is installed. Otherwise it opens the web version, which works in a browser.'
    },
    {
        question: 'Can I pause a challenge run?',
        answer: 'No. Challenge runs cannot be paused, and the recording notes when you leave the app, which keeps the time to beat honest.'
    }
];

const ChallengeAFriendPage = () => (
    <main>
        <ArticleSchema metadata={challengeAFriendPageMetadata} />
        <PageHeader metadata={challengeAFriendPageMetadata} breadcrumbs={BREADCRUMBS} />
        <p>
            In {SITE_NAME} you can send a friend the exact puzzle you solved, with your recorded run attached. They play the same grid and
            race your time move for move, with no account and no server in between: the whole challenge travels inside one share link.
        </p>
        <TechniqueSummary>
            <ul>
                <li>Switch on Challenge mode before you start; the run is recorded and cannot be paused.</li>
                <li>When you finish, share the challenge link from the replay or result screen.</li>
                <li>Your friend sees your time to beat, your timeline and the techniques you used, then races it.</li>
                <li>The link carries the puzzle and its Sudoku Explainer rating.</li>
            </ul>
        </TechniqueSummary>
        <figure className="page-figure">
            <img
                alt="The challenge screen: a rival’s time to beat, a timeline of their moves and their arsenal of techniques, with an Accept challenge button"
                height={782}
                loading="lazy"
                src="/screens/challenge-accept.webp"
                width={360}
            />
            <figcaption>Accepting a rival’s challenge in the app.</figcaption>
        </figure>
        <h2>How a challenge works</h2>
        <ol>
            <li>
                <strong>Record a run.</strong> Turn on Challenge mode on the Home screen and solve a puzzle. Challenge runs cannot be
                paused, and they note when you leave the app.
            </li>
            <li>
                <strong>Send the link.</strong> From the replay screen of a finished challenge run, tap the challenge button. The share
                sheet sends a link with the message “I completed this Sudoku in” and your time, followed by “Can you beat me?”.
            </li>
            <li>
                <strong>Race the recording.</strong> The friend opens the link, sees the rival’s time, the timeline of their moves and the
                techniques they used, and accepts. During the race the app shows whether you lead or the rival is ahead.
            </li>
            <li>
                <strong>Compare the result.</strong> The result screen says whether you beat your rival, were slower or tied, and by how
                much, and puts both runs side by side.
            </li>
        </ol>
        <h2>Rating and fairness</h2>
        <p>
            Every shared puzzle carries its rating on the Sudoku Explainer scale, so a friend knows what they are accepting before they
            start. How that number is measured is explained in the{' '}
            <Link href={sudokuDifficultyRatingPageMetadata.path}>sudoku difficulty rating guide</Link>. Because a challenge run is recorded
            rather than self-reported, the time to beat is the rival’s actual solve.
        </p>
        <h2>Sharing a plain puzzle</h2>
        <p>
            If you only want to send a puzzle, with no run to beat, the share button on a normal game sends the puzzle itself. The link
            opens in the app if it is installed, and on the web otherwise.
        </p>
        <h2>After the race</h2>
        <p>
            Finished challenges are kept like any other game, so you can{' '}
            <Link href={sudokuReplayPageMetadata.path}>replay them move by move</Link> and see your results in{' '}
            <Link href={trackYourProgressPageMetadata.path}>your progress</Link>.
        </p>
        <OpenInApp />
        <FaqPage heading="Challenge a friend FAQ" entries={FAQ_ENTRIES} />
    </main>
);

export default ChallengeAFriendPage;
