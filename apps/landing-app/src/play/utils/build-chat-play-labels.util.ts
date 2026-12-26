import { msg } from '@lingui/core/macro';

import type { ChatPlayLabelsInterface } from '../interfaces/chat-play-labels.interface.ts';
import type { I18n } from '@lingui/core';

export const buildChatPlayLabels = (i18n: I18n): ChatPlayLabelsInterface => ({
    playInChatGpt: i18n._(msg`Play in ChatGPT`),
    setUpInClaude: i18n._(msg`Set up in Claude`),
    addPluginFirst: i18n._(msg`Add the plugin first`)
});
