import { SITE_ORIGIN } from '../../@generic/constant/site-origin.constant.ts';

const sharedUrlPrefix = `${SITE_ORIGIN}/shared/`;

export const isTrustedPlayUrl = (playUrl: string): boolean =>
    playUrl.startsWith(sharedUrlPrefix) && /^_[\w-]+$/u.test(playUrl.slice(sharedUrlPrefix.length));
