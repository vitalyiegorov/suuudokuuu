import { isDefined } from '@rnw-community/shared';

import { SCHEMA_CONTEXT } from '../../constants/schema.constant';
import { extractNodeText } from '../../utils/extract-node-text.util';
import { findSlots } from '../../utils/find-slots.util';
import { HowToStep } from '../how-to-step/how-to-step';
import { JsonLd } from '../json-ld/json-ld';

import type { ReactNode } from 'react';

interface Props {
    readonly name: string;
    readonly children: ReactNode;
    readonly withSchema?: boolean;
}

export const HowTo = ({ children, name, withSchema = false }: Props) => {
    const steps = findSlots(children, HowToStep);
    const schema = withSchema
        ? {
              '@context': SCHEMA_CONTEXT,
              '@type': 'HowTo',
              name,
              step: steps.map(({ props }) => ({ '@type': 'HowToStep', name: props.name, text: extractNodeText(props.children) }))
          }
        : null;

    return (
        <>
            {isDefined(schema) && <JsonLd data={schema} />}
            <ol aria-label={name} className="how-to">
                {steps.map(({ props }) => (
                    <li className="how-to__step" key={props.name}>
                        <strong className="how-to__step-name">{props.name}</strong>
                        <span>{props.children}</span>
                    </li>
                ))}
            </ol>
        </>
    );
};
