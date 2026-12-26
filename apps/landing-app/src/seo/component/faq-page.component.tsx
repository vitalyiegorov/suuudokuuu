import { SCHEMA_CONTEXT } from '../constant/schema-context.constant.ts';
import { extractNodeText } from '../util/extract-node-text.util.ts';

import { JsonLd } from './json-ld.component.tsx';

import type { ReactNode } from 'react';

interface Props {
    readonly entries: readonly { readonly answer: ReactNode; readonly question: ReactNode }[];
    readonly heading: ReactNode;
}

export const FaqPage = ({ entries, heading }: Props) => {
    const schema = {
        '@context': SCHEMA_CONTEXT,
        '@type': 'FAQPage',
        mainEntity: entries.map(({ answer, question }) => ({
            '@type': 'Question',
            name: extractNodeText(question),
            acceptedAnswer: { '@type': 'Answer', text: extractNodeText(answer) }
        }))
    };

    return (
        <>
            <JsonLd data={schema} />
            <section>
                <h2>{heading}</h2>
                {entries.map(({ answer, question }) => (
                    <details key={extractNodeText(question)}>
                        <summary>{question}</summary>
                        <p>{answer}</p>
                    </details>
                ))}
            </section>
        </>
    );
};
