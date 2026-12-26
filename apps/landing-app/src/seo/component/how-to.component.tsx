import { isDefined } from '@rnw-community/shared';

import { SCHEMA_CONTEXT } from '../constant/schema-context.constant.ts';
import { extractNodeText } from '../util/extract-node-text.util.ts';

import { JsonLd } from './json-ld.component.tsx';

import type { ReactNode } from 'react';

interface Props {
    readonly name: string;
    readonly steps: readonly { readonly name: string; readonly text: ReactNode }[];
    readonly withSchema?: boolean;
}

export const HowTo = ({ name, steps, withSchema = false }: Props) => {
    const schema = withSchema
        ? {
              '@context': SCHEMA_CONTEXT,
              '@type': 'HowTo',
              name,
              step: steps.map(step => ({ '@type': 'HowToStep', name: step.name, text: extractNodeText(step.text) }))
          }
        : null;

    return (
        <>
            {isDefined(schema) && <JsonLd data={schema} />}
            <ol aria-label={name} className="how-to">
                {steps.map(step => (
                    <li className="how-to__step" key={step.name}>
                        <strong className="how-to__step-name">{step.name}</strong>
                        <span>{step.text}</span>
                    </li>
                ))}
            </ol>
        </>
    );
};
