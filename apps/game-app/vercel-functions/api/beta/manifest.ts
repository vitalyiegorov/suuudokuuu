import { createBetaHandler } from "../../shared/create-beta-handler.util.ts";

const handler = createBetaHandler("manifest");

export default { fetch: handler };
