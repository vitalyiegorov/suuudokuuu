import { createBetaHandler } from "../../shared/create-beta-handler.util.ts";

const handler = createBetaHandler("apk");

export default { fetch: handler };
