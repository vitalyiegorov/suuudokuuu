import * as Schema from 'effect/Schema';

import { utcDateTimeSchema } from './utc-date-time.schema.js';

const githubReleaseAssetSchema = Schema.Struct({
    browser_download_url: Schema.String,
    name: Schema.String,
    size: Schema.Finite
});

export const githubReleaseSchema = Schema.Struct({
    assets: Schema.Array(githubReleaseAssetSchema),
    body: Schema.NullOr(Schema.String),
    draft: Schema.Boolean,
    name: Schema.NullOr(Schema.String),
    prerelease: Schema.Boolean,
    published_at: Schema.NullOr(utcDateTimeSchema),
    tag_name: Schema.String
});

export const githubReleasesSchema = Schema.Array(Schema.Unknown);

export type GithubRelease = typeof githubReleaseSchema.Type;
export type GithubReleaseAsset = typeof githubReleaseAssetSchema.Type;
