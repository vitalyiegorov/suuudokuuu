import { ChatHostEnum } from '../enum/chat-host.enum.ts';

interface ChatPlayLink {
    readonly setupAnchor: string;
    readonly promptUrl: string | null;
}

export const CHAT_PLAY_LINKS: Readonly<Record<ChatHostEnum, ChatPlayLink>> = {
    [ChatHostEnum.CHATGPT]: {
        setupAnchor: 'chatgpt',
        promptUrl: 'https://chatgpt.com/?q='
    },
    [ChatHostEnum.CLAUDE]: {
        setupAnchor: 'claude',
        promptUrl: null
    }
};
