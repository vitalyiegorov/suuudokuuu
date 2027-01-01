import { TIMELINE_EVENTS_FORMAT } from "./timeline-events-format.constant.ts";

export const TIMELINE_EVENT_COUNT_LIMIT = 2 ** TIMELINE_EVENTS_FORMAT.countBits - 1;
