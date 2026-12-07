import { ChatHostEnum } from '../enums/chat-host.enum';

interface ChatPlayLink {
    readonly name: string;
    readonly setupAnchor: string;
    readonly promptUrl: string | null;
    readonly listingUrl: string | null;
}

export const CHAT_PLAY_LINKS: Readonly<Record<ChatHostEnum, ChatPlayLink>> = {
    [ChatHostEnum.CHATGPT]: {
        name: 'ChatGPT',
        setupAnchor: 'chatgpt',
        promptUrl: 'https://chatgpt.com/?q=',
        listingUrl: null
    },
    [ChatHostEnum.CLAUDE]: {
        name: 'Claude',
        setupAnchor: 'claude',
        promptUrl: null,
        listingUrl: null
    }
};
