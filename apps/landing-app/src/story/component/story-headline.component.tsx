const SENTENCE_GAPS = /(?<=[.?。？।۔؟])(\s*)/u;

interface Props {
    readonly text: string;
}

export const StoryHeadline = ({ text }: Props) => (
    <h2>
        {text.split(SENTENCE_GAPS).map(part => {
            const isSentence = part.trim() !== '';

            return isSentence ? <span key={part}>{part}</span> : part;
        })}
    </h2>
);
