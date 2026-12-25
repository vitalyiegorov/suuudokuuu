import { hookCallsHookRule } from "../../src/structure/rule/hook-calls-hook.rule.ts";
import { createRuleTester } from "../@generic/util/create-rule-tester.util.ts";

const file = "/r/apps/web/src/booking/hook/use-bookings.hook.ts";

createRuleTester().run("hook-calls-hook", hookCallsHookRule, {
  valid: [
    {
      code: "export function useBookings() { return useState(1); }",
      filename: file,
    },
    {
      code: "export const useBookings = () => { React.useEffect(() => {}); };",
      filename: file,
    },
    {
      code: "function useBookings() { return useQuery(); }\nexport { useBookings };",
      filename: file,
    },
    {
      code: "export function useBookings() { const a = useA(); return a; }",
      filename: "/r/apps/web/src/booking/hook/use-bookings.hook.tsx",
    },
    {
      code: "export function makeThing() { return 1; }",
      filename: "/r/apps/web/src/booking/util/make-thing.util.ts",
    },
  ],
  invalid: [
    {
      code: "export function useBookings() { return 1; }",
      filename: file,
      errors: [{ message: /calls a hook/ }],
    },
    {
      code: "export const useBookings = () => helper();",
      filename: file,
      errors: 1,
    },
    {
      code: "useOutside();\nexport function useBookings() { return 1; }",
      filename: file,
      errors: 1,
    },
    { code: "export const useBookings = 1;", filename: file, errors: 1 },
  ],
});

createRuleTester().run("hook-calls-hook on any hook-kind file", hookCallsHookRule, {
  valid: [
    {
      code: "export function useThing() { return use(ctx); }",
      filename: "/r/apps/web/src/booking/hook/use-thing.hook.web.ts",
    },
    {
      code: "export function useThing() { return useState(1); }",
      filename: "/r/apps/web/src/booking/hook/use-thing.hook.tv.ts",
      options: [{ platforms: ["tv"] }],
    },
  ],
  invalid: [
    {
      code: "export function useThing() { return 1; }",
      filename: "/r/apps/web/src/booking/hook/use-thing.hook.web.ts",
      errors: [{ message: /AGENTS\.md, UI/ }],
    },
    {
      code: "export function thing() { return 1; }",
      filename: "/r/apps/web/src/booking/util/thing.hook.ts",
      errors: 1,
    },
  ],
});
