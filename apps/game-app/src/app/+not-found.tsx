import { Redirect } from 'expo-router';

import { HomeHrefConstant } from '../@generic/constant/home-href.constant.ts';

export default function NotFound() {
    return <Redirect href={HomeHrefConstant} />;
}
