import { createContext } from "react";

import { emptyFn } from "@rnw-community/shared";

export const PressFeedbackContext = createContext<() => void>(emptyFn);
