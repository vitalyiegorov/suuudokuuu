import { SE_RATING_CEILING } from "@suuudokuuu/rating";
import Link from "next/link";

import { SITE_AUTHOR_NAME } from "../../@generic/constant/site-author-name.constant.ts";
import { SITE_LINKS } from "../../@generic/constant/site-links.constant.ts";
import { hardestSudokuPuzzlesPageMetadata } from "../../famous-puzzle/metadata/hardest-sudoku-puzzles-page.metadata.ts";
import { homePageMetadata } from "../../home/metadata/home-page.metadata.ts";
import { RATING_SAMPLE_SIZE } from "../../rating/constant/rating-sample-size.constant.ts";
import { sudokuDifficultyRatingPageMetadata } from "../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts";
import { PageHeader } from "../../seo/component/page-header.component.tsx";
import { techniquesPageMetadata } from "../../technique/metadata/techniques-page.metadata.ts";
import { aboutPageMetadata } from "../metadata/about-page.metadata.ts";
import { editorialPolicyPageMetadata } from "../metadata/editorial-policy-page.metadata.ts";

const ISSUES_URL = `${SITE_LINKS.GITHUB}/issues`;

const BREADCRUMBS = [{ label: "Home", path: homePageMetadata.path }, { label: "Editorial policy" }];

export const EditorialPolicyPage = () => (
  <main>
    <PageHeader metadata={editorialPolicyPageMetadata} breadcrumbs={BREADCRUMBS} />
    <p>
      {SITE_AUTHOR_NAME} publishes the guides on this site and is responsible for what they say. The
      boards, the steps and our own ratings come from the same code the game runs. Ratings we quote
      from others are marked. Names, rules and history are checked against the sources listed on the
      page.
    </p>
    <h2>Who is responsible</h2>
    <p>
      One person runs this site. There is no editorial team and no outside reviewer. More about the
      author is on the <Link href={aboutPageMetadata.path}>about page</Link>.
    </p>
    <h2>Where the boards and steps come from</h2>
    <p>
      Every example on a <Link href={techniquesPageMetadata.path}>technique page</Link> is a real
      puzzle position. When the site is built, our solver has to find the technique on that board
      again. If it does not, the build stops and nothing is published. The highlighted cells and the
      digits to place or erase are the solver’s result, not a drawing.
    </p>
    <h2>Where the numbers come from</h2>
    <p>
      Difficulty ratings follow the Sudoku Explainer scale. Our own program measures them. It cannot
      rate a puzzle above {SE_RATING_CEILING} and shows {SE_RATING_CEILING}+ instead. The figures
      for each level are counted on a fixed set of {RATING_SAMPLE_SIZE} rated puzzles per level. The{" "}
      <Link href={sudokuDifficultyRatingPageMetadata.path}>difficulty rating guide</Link> explains
      the scale and its limits.
    </p>
    <p>
      For the <Link href={hardestSudokuPuzzlesPageMetadata.path}>hardest known puzzles</Link> our
      program is not enough. There we quote the rating that the solving community published for the
      same grid, and say that it is not our own measurement.
    </p>
    <h2>How we use sources</h2>
    <p>
      Technique and record-puzzle pages end with a list of sources. We open and read each one before
      we list it. Players do not always agree on a name or on what counts as a technique. Where that
      matters, the page says so. We explain things in our own words and with our own boards.
    </p>
    <h2>Translations</h2>
    <p>
      The English page is the original. If a translation says something else, the English page
      counts and the translation is wrong. Please <a href={ISSUES_URL}>tell us</a>.
    </p>
    <h2>Corrections</h2>
    <p>
      Found a mistake? Report it in the public <a href={ISSUES_URL}>issue tracker</a> on GitHub,
      which needs a free account. We check it against the code or the sources, correct every page
      that repeats it, and change the date at the top of the page. Every change to the site is
      public in the <a href={SITE_LINKS.GITHUB}>source code</a>.
    </p>
  </main>
);
