import * as Option from 'effect/Option';
import * as Schema from 'effect/Schema';

import {
    DevelopmentApkAssetName,
    DevelopmentChecksumsAssetName,
    DevelopmentIpaAssetName,
    DevelopmentReleaseAssetNames,
    DevelopmentMetadataMarkerPrefix,
    DevelopmentReleaseTagPattern,
    MaximumChecksumsByteLength
} from './beta-release.constant.js';
import { githubReleaseSchema, githubReleasesSchema } from './github-release.schema.js';
import { releaseMetadataSchema } from './release-metadata.schema.js';

import type { BetaReleaseCandidate, ParsedReleaseMetadata } from './beta-release.interface.js';
import type { GithubRelease, GithubReleaseAsset } from './github-release.schema.js';

const MetadataMarkerPattern = /^<!-- suuudokuuu-development-metadata (.+?) -->/u;

const decodeMetadataJson = Schema.decodeOption(Schema.fromJsonString(releaseMetadataSchema), { onExcessProperty: 'error' });
const decodeGithubRelease = Schema.decodeUnknownOption(githubReleaseSchema);
const isGithubReleaseList = Schema.is(githubReleasesSchema);

const parseReleaseMetadata = (releaseBody: string): ParsedReleaseMetadata | null => {
    const markerOccurrences = releaseBody.split(DevelopmentMetadataMarkerPrefix).length - 1;
    const markerMatch = MetadataMarkerPattern.exec(releaseBody);
    const completeMarker = markerMatch?.at(0) ?? null;
    const metadataJson = markerMatch?.at(1) ?? null;
    if (markerOccurrences !== 1 || completeMarker === null || metadataJson === null) {
        return null;
    }

    const metadata = Option.getOrNull(decodeMetadataJson(metadataJson));
    if (metadata === null) {
        return null;
    }

    return {
        metadata,
        releaseNotes: releaseBody.slice(completeMarker.length).trim()
    };
};

interface NumberedBetaReleaseCandidate {
    readonly artifactAttempt: number;
    readonly candidate: BetaReleaseCandidate;
    readonly publishAttempt: number;
    readonly tagNumber: number;
}

interface CandidateAssets {
    readonly apk: GithubReleaseAsset;
    readonly checksums: GithubReleaseAsset;
    readonly ipa: GithubReleaseAsset;
}

export type BetaReleaseCandidatesParseResult =
    | { readonly candidates: readonly BetaReleaseCandidate[]; readonly status: 'valid' }
    | { readonly status: 'invalid' };

const parseTagNumber = (tagName: string): Pick<NumberedBetaReleaseCandidate, 'artifactAttempt' | 'publishAttempt' | 'tagNumber'> | null => {
    const tagMatch = DevelopmentReleaseTagPattern.exec(tagName);
    const tagNumberText = tagMatch?.at(1) ?? null;
    const artifactAttemptText = tagMatch?.at(2) ?? null;
    const publishAttemptText = tagMatch?.at(3) ?? null;
    if (tagNumberText === null || artifactAttemptText === null || publishAttemptText === null) {
        return null;
    }

    const tagNumber = Number(tagNumberText);
    const artifactAttempt = Number(artifactAttemptText);
    const publishAttempt = Number(publishAttemptText);

    return Number.isSafeInteger(tagNumber) && Number.isSafeInteger(artifactAttempt) && Number.isSafeInteger(publishAttempt)
        ? { artifactAttempt, publishAttempt, tagNumber }
        : null;
};

const findReleaseAsset = (release: GithubRelease, assetName: string): GithubReleaseAsset | null =>
    release.assets.find(asset => asset.name === assetName) ?? null;

const getCandidateAssets = (release: GithubRelease): CandidateAssets | null => {
    const ipaAsset = findReleaseAsset(release, DevelopmentIpaAssetName);
    const apkAsset = findReleaseAsset(release, DevelopmentApkAssetName);
    const checksumsAsset = findReleaseAsset(release, DevelopmentChecksumsAssetName);
    if (ipaAsset === null || apkAsset === null || checksumsAsset === null) {
        return null;
    }

    return { apk: apkAsset, checksums: checksumsAsset, ipa: ipaAsset };
};

const hasExactAssets = (release: GithubRelease) => {
    const uniqueAssetNames = new Set(release.assets.map(asset => asset.name));
    const hasExpectedAssetNames = DevelopmentReleaseAssetNames.every(assetName => uniqueAssetNames.has(assetName));

    return (
        release.assets.length === DevelopmentReleaseAssetNames.length &&
        uniqueAssetNames.size === DevelopmentReleaseAssetNames.length &&
        hasExpectedAssetNames &&
        release.assets.every(
            asset => asset.size > 0 && (asset.name !== DevelopmentChecksumsAssetName || asset.size <= MaximumChecksumsByteLength)
        )
    );
};

const createCandidate = (
    release: GithubRelease,
    tag: Pick<NumberedBetaReleaseCandidate, 'artifactAttempt' | 'tagNumber'>,
    assets: CandidateAssets,
    parsedMetadata: ReturnType<typeof parseReleaseMetadata>
): BetaReleaseCandidate | null => {
    if (parsedMetadata === null || release.name === null || release.published_at === null) {
        return null;
    }
    if (
        ![assets.ipa, assets.apk, assets.checksums].every(
            asset =>
                asset.browser_download_url ===
                `https://github.com/vitalyiegorov/suuudokuuu/releases/download/${release.tag_name}/${asset.name}`
        )
    ) {
        return null;
    }

    if (parsedMetadata.metadata.bundleVersion !== `${tag.tagNumber}.${tag.artifactAttempt}`) {
        return null;
    }

    return {
        ...parsedMetadata.metadata,
        apkUrl: assets.apk.browser_download_url,
        checksumsUrl: assets.checksums.browser_download_url,
        ipaUrl: assets.ipa.browser_download_url,
        name: release.name,
        publishedAt: release.published_at,
        releaseNotes: parsedMetadata.releaseNotes,
        runNumber: tag.tagNumber,
        tagName: release.tag_name
    };
};

const createNumberedCandidate = (release: GithubRelease): NumberedBetaReleaseCandidate | null => {
    const tag = parseTagNumber(release.tag_name);
    const assets = getCandidateAssets(release);
    if (release.draft || !release.prerelease || tag === null || release.body === null || assets === null || !hasExactAssets(release)) {
        return null;
    }

    const parsedMetadata = parseReleaseMetadata(release.body);

    const candidate = createCandidate(release, tag, assets, parsedMetadata);
    if (candidate === null) {
        return null;
    }

    return {
        artifactAttempt: tag.artifactAttempt,
        candidate,
        publishAttempt: tag.publishAttempt,
        tagNumber: tag.tagNumber
    };
};

const compareCandidates = (first: NumberedBetaReleaseCandidate, second: NumberedBetaReleaseCandidate) => {
    if (first.tagNumber !== second.tagNumber) {
        return first.tagNumber > second.tagNumber ? -1 : 1;
    }

    if (first.artifactAttempt !== second.artifactAttempt) {
        return first.artifactAttempt > second.artifactAttempt ? -1 : 1;
    }

    if (first.publishAttempt === second.publishAttempt) {
        return 0;
    }

    return first.publishAttempt > second.publishAttempt ? -1 : 1;
};

const createCandidates = (releases: readonly unknown[]): readonly BetaReleaseCandidate[] =>
    releases
        .flatMap(input => {
            const release = Option.getOrNull(decodeGithubRelease(input));
            const numberedCandidate = release === null ? null : createNumberedCandidate(release);

            return numberedCandidate === null ? [] : [numberedCandidate];
        })
        .sort(compareCandidates)
        .map(numberedCandidate => numberedCandidate.candidate);

export const parseBetaReleaseCandidates = (input: unknown): BetaReleaseCandidatesParseResult =>
    isGithubReleaseList(input) ? { candidates: createCandidates(input), status: 'valid' } : { status: 'invalid' };
