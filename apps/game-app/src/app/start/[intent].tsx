import * as Option from 'effect/Option';
import * as Schema from 'effect/Schema';
import { Redirect, useLocalSearchParams } from 'expo-router';

import { isDefined } from '@rnw-community/shared';

import { HomeHrefConstant } from '../../@generic/constants/home-href.constant.ts';
import { StoreIntentScreen } from '../../screens/components/store-intent-screen/store-intent.screen.tsx';
import { StoreIntentSchema } from '../../screens/schema/store-intent.schema.ts';

export default function StartPage() {
    const params = useLocalSearchParams<{ intent?: string | string[] }>();
    const intent = Option.getOrUndefined(Schema.decodeUnknownOption(StoreIntentSchema)(params.intent));

    return isDefined(intent) ? <StoreIntentScreen intent={intent} /> : <Redirect href={HomeHrefConstant} />;
}
