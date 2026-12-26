# Store event calendar

Planning snapshot: 2026-10-10. These five editorial drafts promote always-available features and do not qualify as store events. Dates are conditional local calendar dates; set start/end times in each store’s required time zone only after the activation gates pass.

## Calendar

Store event text below is English source copy. Apple name, short description, and long description use Apple's 30, 50, and 120 character limits. Google Play taglines and descriptions use its 80 and 500 character limits. The Play event title is an internal-only console name; no title limit is asserted here. Counts include spaces and punctuation; count the exact Unicode characters as entered.

| Window       | Existing feature and candidate app link                                           | Apple badge and event name          | Apple short description          | Apple long description                                                                                               | Play event type and title                | Play tagline                                          | Play description                                                                                                                                                                                                              | Conditional target date                  |
| ------------ | --------------------------------------------------------------------------------- | ----------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Oct 31–Nov 1 | Custom themes; `suuudokuuu://settings/themes`, then choose a theme                | Special Event — Theme Your Sudoku   | Make the board feel like yours   | Open Theme in Settings and choose a look for your Sudoku board.                                                      | TIME-LIMITED_EVENT — Theme Your Sudoku   | Choose a fresh look for your Sudoku board             | Open Theme in Settings to browse the available board looks and choose one for your next Sudoku session. This is a short invitation to explore the existing theme options; no new theme or reward is being added.              | Oct 17, if every activation gate passes. |
| Nov 7–8      | Infinity difficulty; `suuudokuuu://play`, then select Infinity and Start puzzle   | Special Event — Infinity Weekend    | Take on an Infinity puzzle       | Choose Infinity on Play and solve the hardest logical puzzles this weekend. No event mode or leaderboard is added.   | TIME-LIMITED_EVENT — Infinity Weekend    | Infinity Sudoku: take on the hardest logical tier     | Choose Infinity on the Play screen and solve an Infinity puzzle this weekend. Infinity is an existing difficulty for players seeking the hardest logical solves; there is no event leaderboard, prize, or special event mode. | Oct 24, if every activation gate passes. |
| Nov 11–17    | Daily puzzle and solved-daily streak; `suuudokuuu://daily`                        | Special Event — Daily Puzzle Week   | Return for a daily Sudoku        | Solve each day's puzzle in Daily this week. Your solved-daily streak continues; no event tracker or reward is added. | TIME-LIMITED_EVENT — Daily Puzzle Week   | A new daily Sudoku, every day this week               | Open Daily and solve that day's puzzle throughout this seven-day invitation. The existing streak counts consecutive UTC days with a solved daily puzzle; there is no event-specific tracker, reward, or competition.          | Oct 28, if every activation gate passes. |
| Nov 18–24    | Completed puzzle Stats; `suuudokuuu://history`, then choose difficulty and a game | Special Event — Replay Week         | Revisit a completed Sudoku       | Open Stats, choose a completed puzzle, then Replay to review its recorded solving steps.                             | TIME-LIMITED_EVENT — Replay Week         | Replay a completed Sudoku and trace its solving steps | Open Stats, select a completed puzzle, then choose Replay to move through its recorded solving steps. This week highlights the existing replay feature; it does not add new puzzles or an event score.                        | Nov 4, if every activation gate passes.  |
| Dec 12–18    | Challenge mode; `suuudokuuu://play`, enable Challenge mode, then Start puzzle     | Special Event — Challenge Mode Week | Race the puzzle's built-in rival | Enable Challenge mode on Play to solve against the built-in rival's pace. This solo mode is not live multiplayer.    | TIME-LIMITED_EVENT — Challenge Mode Week | Solve against Sudoku's built-in rival pace            | Enable Challenge mode on the Play screen and start a puzzle to compare your solve with its built-in rival pace. This is a solo mode with a generated rival, not a live multiplayer event or public leaderboard.               | Nov 28, if every activation gate passes. |

### Store eligibility and activation gates

- **No entry is submission-ready on either store.** Apple excludes repetitive daily tasks and general awareness promotions; its Special Event badge calls for new content, features, or goods. Google excludes evergreen and routine promotions and requires new, noteworthy, user-facing content that runs in-app during the event and is easy to find on opening the app. A timed marketing message about an unchanged feature does not meet these requirements. The release/store owner must identify and verify a real qualifying in-app moment before reworking any draft for submission; none is identified here.
- The Daily screen displays a streak of won daily puzzles on consecutive UTC days. History separately counts any played local day. There is no event-specific tracker, reward, leaderboard, or special event state. Do not describe Infinity as a competition or Challenge mode as live multiplayer.
- The event artwork kit tracked in [issue #473](https://github.com/vitalyiegorov/suuudokuuu/issues/473) is pending. Artwork is an activation dependency for store submission, not for this planning calendar. Do not submit until the required platform artwork has been created, reviewed, localized as needed, and checked against current asset specs.
- Confirm account eligibility for Play featuring and deep links in Play Console. Before submission, test each full URL on installed production builds, including onboarding and the next user action. History requires a completed puzzle before Replay is available.
- For each window, the release/store owner decides whether and which eligible event to request Play featuring for, within the remaining quarterly quotas of four broad-audience and two specific-audience requests. These dates are conditional planning targets, not five allocated requests; choose featuring when creating that event and submit it at least 14 days before start.

## Cadence and owners

| Timing                                                     | Owner                     | Work                                                                                                                                                                                                                                                                             |
| ---------------------------------------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 8 weeks before the event, or immediately for this snapshot | Store-media lead          | Confirm feature and route still exist, choose the event window, check the live store rules, and approve the store-specific event type.                                                                                                                                           |
| 6–8 weeks before                                           | Copy owner                | Draft English metadata, verify every field's character limit, and document the exact user path and any eligibility conditions.                                                                                                                                                   |
| 4–6 weeks before                                           | Artwork owner             | Adapt the approved #473 kit for each store's event assets and locale needs; keep event-specific visuals distinct.                                                                                                                                                                |
| 2–4 weeks before                                           | Store-media lead          | After all activation gates pass, submit Apple for review; set discoverability no more than 14 days before start. If the owner chooses an eligible Play featuring request within the remaining quota, select it when creating the event and submit at least 14 days before start. |
| At least 4 days before                                     | Store-media lead          | Submit eligible Play content if featuring is not requested; review can take up to 4 days. Play permits submission at most 60 days ahead and locks event editing after submission.                                                                                                |
| 2–3 days before                                            | Copy and artwork reviewer | Check rendered previews, locale coverage, routes, dates, policy eligibility, and that the in-app experience matches the copy.                                                                                                                                                    |
| After the event                                            | Store-media lead          | Record approval/rejection and performance, then carry useful learnings into the next monthly draft.                                                                                                                                                                              |

Roles are responsibilities, not named assignees. The release/store owner makes the final eligibility and submission decision; no calendar entry is approved for publication by this document.

## Localization plan

English (`en-US`) is the source language. Translate only after English copy and destination are approved; review every localized field against the same platform limits and confirm store locale codes before upload. The current fastlane catalogs contain 13 Play locales and 12 App Store locales:

| Language                | Google Play | App Store |
| ----------------------- | ----------- | --------- |
| Arabic                  | `ar`        | `ar-SA`   |
| Bengali                 | `bn-BD`     | —         |
| German                  | `de-DE`     | `de-DE`   |
| English (United States) | `en-US`     | `en-US`   |
| Spanish (Spain)         | `es-ES`     | `es-ES`   |
| Spanish (Mexico)        | —           | `es-MX`   |
| French (France)         | `fr-FR`     | `fr-FR`   |
| Hindi                   | `hi-IN`     | `hi`      |
| Indonesian              | `id`        | `id`      |
| Portuguese (Brazil)     | `pt-BR`     | `pt-BR`   |
| Swedish                 | `sv-SE`     | `sv`      |
| Ukrainian               | `uk`        | `uk`      |
| Urdu                    | `ur`        | —         |
| Chinese (Simplified)    | `zh-CN`     | `zh-Hans` |

The locale set is read from `apps/game-app/fastlane/metadata/{android,ios}`. A dash means that locale is not in that store catalog; do not create a locale by inference.

## References

Rules checked 2026-10-10. Before submission, recheck [Apple event eligibility and copy limits](https://developer.apple.com/app-store/in-app-events/), [Apple scheduling](https://developer.apple.com/help/app-store-connect/offer-in-app-events/offer-in-app-events/), [Play content quality](https://support.google.com/googleplay/android-developer/answer/12929944), and [Play scheduling and featuring](https://support.google.com/googleplay/android-developer/answer/12932541). Apple events may run up to 31 days; Play events up to four weeks. Apple’s 14-day advance promotion window is not a mandatory submission lead time.
