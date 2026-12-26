import * as Schema from 'effect/Schema';

import { StoreIntentEnum } from '../enum/store-intent.enum.ts';

export const StoreIntentSchema = Schema.Enum(StoreIntentEnum);
