import { createBetaHandler } from "../../shared/create-beta-handler.util.ts";

const handler = createBetaHandler("release");

export default { fetch: handler };
