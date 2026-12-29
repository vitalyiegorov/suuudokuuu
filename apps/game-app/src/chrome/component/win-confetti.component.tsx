import { useEffect, useState } from "react";

import { useReduceMotion } from "../../preference/hook/use-reduce-motion.hook.ts";

import { ConfettiBurst } from "./confetti-burst.component.tsx";

const CelebrationDurationMs = 5000;

export const WinConfetti = () => {
  const isMotionReduced = useReduceMotion();
  const [isCelebrating, setIsCelebrating] = useState(true);

  useEffect(() => {
    const celebrationTimeout = setTimeout(() => setIsCelebrating(false), CelebrationDurationMs);

    return () => clearTimeout(celebrationTimeout);
  }, []);

  return isCelebrating && !isMotionReduced ? <ConfettiBurst /> : null;
};
