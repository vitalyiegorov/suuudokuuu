import { createBetaHandler } from "../../shared/create-beta-handler.util.ts";

const handler = createBetaHandler("ipa");

export default { fetch: handler };
