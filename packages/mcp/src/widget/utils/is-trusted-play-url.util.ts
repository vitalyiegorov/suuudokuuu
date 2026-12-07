import { SITE_ORIGIN } from '../../constants/site.constant.js';

const sharedUrlPrefix = `${SITE_ORIGIN}/shared/`;

export const isTrustedPlayUrl = (playUrl: string): boolean =>
    playUrl.startsWith(sharedUrlPrefix) && /^_[\w-]+$/u.test(playUrl.slice(sharedUrlPrefix.length));
