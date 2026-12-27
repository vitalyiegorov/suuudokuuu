import { challengeAFriendPageMetadata } from "../../../product/metadata/challenge-a-friend-page.metadata.ts";
import { ChallengeAFriendPage } from "../../../product/screen/challenge-a-friend-page.screen.tsx";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(challengeAFriendPageMetadata);

export default ChallengeAFriendPage;
