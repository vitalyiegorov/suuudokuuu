export const DevelopmentReleaseApiUrl =
  "https://api.github.com/repos/vitalyiegorov/suuudokuuu/releases?per_page=100";
export const DevelopmentReleaseTagPattern = /^development-([1-9]\d*)-([1-9]\d*)-([1-9]\d*)$/u;
export const DevelopmentIpaAssetName = "suuudokuuu-development.ipa";
export const DevelopmentApkAssetName = "suuudokuuu-development.apk";
export const DevelopmentChecksumsAssetName = "SHA256SUMS";
export const DevelopmentReleaseAssetNames = [
  DevelopmentIpaAssetName,
  DevelopmentApkAssetName,
  DevelopmentChecksumsAssetName,
] as const;
export const DevelopmentMetadataMarkerPrefix = "<!-- suuudokuuu-development-metadata ";
export const MaximumChecksumsByteLength = 4096;
export const MaximumGithubReleasesByteLength = 4_194_304;
export const MaximumChecksumCandidateAttempts = 5;
export const UpstreamRequestTimeoutMilliseconds = 10000;
export const HttpOkStatus = 200;
export const HttpFoundStatus = 302;
export const HttpNotFoundStatus = 404;
export const HttpMethodNotAllowedStatus = 405;
export const HttpBadGatewayStatus = 502;
export const BetaJsonContentType = "application/json; charset=utf-8";
export const BetaXmlContentType = "application/xml; charset=utf-8";
export const BetaSuccessCdnCacheControl = "max-age=60, stale-while-revalidate=300";
export const BetaNotFoundErrorMessage = "No development build is available";
export const BetaUpstreamFailureErrorMessage = "Development build service is unavailable";
export const BetaMethodNotAllowedErrorMessage = "Method not allowed";
export const BetaAllowedMethods = "GET, HEAD";
export const BetaAllowHeaderName = "Allow";
export const GithubReleasesTokenEnvironmentVariable = "GITHUB_RELEASES_TOKEN";
