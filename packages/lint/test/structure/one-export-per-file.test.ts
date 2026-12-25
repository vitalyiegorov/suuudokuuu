import { oneExportPerFileRule } from "../../src/structure/rule/one-export-per-file.rule.ts";
import { createRuleTester } from "../@generic/util/create-rule-tester.util.ts";

const options = [{ frameworkDirs: ["apps/web/src/app"] }];
const file = "/r/apps/api/src/booking/schema/booking.schema.ts";

createRuleTester().run("one-export-per-file", oneExportPerFileRule, {
  valid: [
    { code: "export const { a } = value;", filename: file, options },
    {
      code: "export const a = 1;\nexport const b = 2;",
      filename: "/r/apps/api/api/run.ts",
      options,
    },
    { code: "export const BookingSchema = 1;", filename: file, options },
    {
      code: "export class Booking {}\nexport interface Booking { id: string }",
      filename: file,
      options,
    },
    {
      code: "export type Booking = string;\nexport const Booking = 1;",
      filename: file,
      options,
    },
    {
      code: "const helper = 1;\nexport const BookingSchema = helper;",
      filename: file,
      options,
    },
    {
      code: "export { a } from './a.ts';\nexport { b } from './b.ts';",
      filename: "/r/packages/core/src/index.ts",
      options,
    },
    {
      code: "export const metadata = {};\nexport function generateMetadata() {}\nexport default function Page() {}",
      filename: "/r/apps/web/src/app/page.tsx",
      options,
    },
    {
      code: "export const a = 1;\nexport const b = 2;",
      filename: "/r/scripts/tools.ts",
      options,
    },
    {
      code: "export const alt = 'Logo';\nexport const size = { width: 1200, height: 630 };\nexport const contentType = 'image/png';\nexport function generateImageMetadata() { return []; }\nexport default function Image() {}",
      filename: "/r/apps/web/src/app/[lang]/opengraph-image.tsx",
      options,
    },
  ],
  invalid: [
    {
      code: "export const { a, b } = value;",
      filename: file,
      options,
      errors: [{ message: /Export "b" is an extra export/ }],
    },
    {
      code: "export const [first, ...rest] = list;",
      filename: file,
      options,
      errors: [{ message: /Export "rest"/ }],
    },
    {
      code: "export const { a = 1, nested: { c }, ...others } = value;",
      filename: file,
      options,
      errors: 2,
    },
    {
      code: "export const A = 1;\nexport const B = 2;",
      filename: file,
      options,
      errors: [{ message: /Export "B" is an extra export/ }],
    },
    {
      code: "export function a() {}\nexport type B = string;\nexport interface C {}",
      filename: file,
      options,
      errors: 2,
    },
    {
      code: "export const metadata = {};\nexport const helper = 1;",
      filename: "/r/apps/web/src/app/layout.tsx",
      options,
      errors: [{ message: /"helper"/ }],
    },
    {
      code: "export const metadata = {};\nexport const other = 1;",
      filename: file,
      options,
      errors: [{ message: /"other"/ }],
    },
    {
      code: "export { a, b };\nconst a = 1, b = 2;",
      filename: file,
      options,
      errors: 1,
    },
  ],
});

createRuleTester().run("one-export-per-file entry files", oneExportPerFileRule, {
  valid: [
    {
      code: "export const a = 1;\nexport const b = 2;",
      filename: "/r/src/main.tsx",
      options: [{ workspaceRoots: ["."], entryFiles: ["src/main.tsx"] }],
    },
  ],
  invalid: [
    {
      code: "export const a = 1;\nexport const b = 2;",
      filename: "/r/src/main.tsx",
      options: [{ workspaceRoots: ["."] }],
      errors: 1,
    },
  ],
});
