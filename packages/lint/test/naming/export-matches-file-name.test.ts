import { exportMatchesFileNameRule } from "../../src/naming/rule/export-matches-file-name.rule.ts";
import { createRuleTester } from "../@generic/util/create-rule-tester.util.ts";

const options = [{ frameworkDirs: ["apps/web/src/app"] }];
const at = (path: string, code: string) => ({
  code,
  filename: `/r/${path}`,
  options,
});

createRuleTester().run("export-matches-file-name", exportMatchesFileNameRule, {
  valid: [
    at(
      "packages/contracts/src/booking/schema/booking.create-schema.ts",
      "export const BookingCreateSchema = 1;",
    ),
    at("apps/api/src/booking/schema/booking.schema.ts", "export const BookingSchema = 1;"),
    at("apps/api/src/booking/error/not-found.error.ts", "export class NotFoundError {}"),
    at(
      "apps/api/src/booking/repository/booking.repository.ts",
      "export class BookingRepository {}",
    ),
    at("apps/api/src/platform/layer/platform.layer.ts", "export const PlatformLayer = 1;"),
    at("apps/api/src/booking/type/booking.type.ts", "export type BookingType = string;"),
    at("apps/web/src/booking/hook/use-bookings.hook.ts", "export function useBookings() {}"),
    at(
      "apps/web/src/booking/component/booking-card.component.tsx",
      "export function BookingCard() { return <div />; }",
    ),
    at("apps/web/src/booking/style/booking-card.style.ts", "export const BookingCardStyles = {};"),
    at("apps/api/src/catalog/constant/max-retries.constant.ts", "export const MAX_RETRIES = 3;"),
    at(
      "apps/api/src/catalog/migration/0001-initial.migration.ts",
      "export const Migration0001Initial = 1;",
    ),
    at("apps/api/src/session/type-guard/is-session.type-guard.ts", "export const isSession = 1;"),
    at("apps/web/src/i18n/util/setup-server-i18n.util.ts", "export function setupServerI18n() {}"),
    at("apps/api/src/i18n/constant/i18n-locales.constant.ts", "export const I18N_LOCALES = 1;"),
    at("apps/api/src/i18n/constant/a11y-label.constant.ts", "export const A11Y_LABEL = 1;"),
    at("apps/api/src/storage/provider/s3-client.provider.ts", "export const S3Client = 1;"),
    at(
      "apps/api/src/catalog/migration/0001-add-i18n.migration.ts",
      "export const Migration0001AddI18n = 1;",
    ),
    at("apps/web/src/chart/component/canvas-3d.component.tsx", "export const Canvas3D = 1;"),
    at("apps/api/src/storage/provider/s3-api.provider.ts", "export const S3API = 1;"),
    at("apps/web/src/i18n/constant/v2-i18n.constant.ts", "export const V2I18n = 1;"),
    at("apps/web/src/chart/component/canvas3d.component.tsx", "export const Canvas3D = 1;"),
    at("apps/api/src/session/service/session.service.ts", "export class SessionService {}"),
    at(
      "apps/api/src/booking/schema/booking.schema.ts",
      "export { BookingSchema };\nconst BookingSchema = 1;",
    ),
    at("packages/core/src/index.ts", "export { Anything } from './x.ts';"),
    at(
      "apps/web/src/app/page.tsx",
      "export const metadata = {};\nexport default function Page() { return <div />; }",
    ),
    at("apps/api/test/booking/booking.test.ts", "export const anything = 1;"),
    at(
      "apps/web/src/app/icon.tsx",
      "export const size = { width: 32, height: 32 };\nexport const contentType = 'image/png';\nexport default function Icon() { return <div />; }",
    ),
  ],
  invalid: [
    {
      ...at(
        "packages/contracts/src/booking/schema/booking.create-schema.ts",
        "export const CreateBookingSchema = 1;",
      ),
      errors: 1,
    },
    {
      ...at(
        "packages/contracts/src/booking/schema/booking.id-schema.ts",
        "export const BookingId = 1;",
      ),
      errors: [{ message: /ends in Schema/ }],
    },
    {
      ...at(
        "packages/contracts/src/booking/schema/booking.create-schema.ts",
        "export const Booking = 1;",
      ),
      errors: [{ message: /ends in Schema/ }],
    },
    {
      ...at("apps/api/src/booking/schema/booking.schema.ts", "export const Booking = 1;"),
      errors: [{ message: /ends in Schema/ }],
    },
    {
      ...at("apps/api/src/booking/service/booking.service.ts", "export class Booking {}"),
      errors: [{ message: /ends in Service/ }],
    },
    {
      ...at("apps/api/src/booking/error/not-found.error.ts", "export class NotFound {}"),
      errors: [{ message: /ends in Error/ }],
    },
    {
      ...at("apps/api/src/booking/repository/booking.repository.ts", "export class Booking {}"),
      errors: [{ message: /ends in Repository/ }],
    },
    {
      ...at("apps/api/src/platform/layer/platform.layer.ts", "export const Platform = 1;"),
      errors: [{ message: /ends in Layer/ }],
    },
    {
      ...at("apps/api/src/booking/schema/booking.schema.ts", "export const { Booking } = x;"),
      errors: 1,
    },
    {
      ...at("apps/api/src/booking/schema/booking.schema.ts", "export const InvoiceSchema = 1;"),
      errors: [
        {
          message: /Export "InvoiceSchema" does not match the file name "booking\.schema\.ts"/,
        },
      ],
    },
    {
      ...at("apps/web/src/booking/hook/use-bookings.hook.ts", "export function useBooking() {}"),
      errors: 1,
    },
    {
      ...at(
        "apps/web/src/booking/component/booking-card.component.tsx",
        "export function Card() { return <div />; }",
      ),
      errors: 1,
    },
    {
      ...at("apps/api/src/booking/service/booking.service.ts", "export class BookingsService {}"),
      errors: 1,
    },
    {
      ...at("apps/web/src/chart/component/canvas-3d.component.tsx", "export const Canvas4D = 1;"),
      errors: 1,
    },
    {
      ...at("apps/api/src/storage/provider/s3-api.provider.ts", "export const S3Api2 = 1;"),
      errors: 1,
    },
    {
      ...at(
        "apps/api/src/catalog/migration/0001-add-i18n.migration.ts",
        "export const Migration0002AddI18n = 1;",
      ),
      errors: [{ message: /migration0002-add-i18n/ }],
    },
  ],
});

createRuleTester().run("export-matches-file-name suffixKinds option", exportMatchesFileNameRule, {
  valid: [
    at("apps/api/src/booking/handler/booking.handler.ts", "export const BookingHandler = 1;"),
    {
      ...at("apps/api/src/booking/service/booking.service.ts", "export class Booking {}"),
      options: [{ suffixKinds: ["handler"] }],
    },
    {
      ...at("apps/api/src/booking/handler/booking.handler.ts", "export const BookingHandler = 1;"),
      options: [{ suffixKinds: ["handler"] }],
    },
  ],
  invalid: [
    {
      ...at("apps/api/src/booking/handler/booking.handler.ts", "export const Booking = 1;"),
      options: [{ suffixKinds: ["handler"] }],
      errors: [{ message: /ends in Handler/ }],
    },
  ],
});

createRuleTester().run(
  "export-matches-file-name hyphenated suffix kinds",
  exportMatchesFileNameRule,
  {
    valid: [
      {
        code: "export const BookUseCase = 1;",
        filename: "/r/apps/api/src/session/use-case/book.use-case.ts",
        options: [{ suffixKinds: ["use-case"] }],
      },
      {
        code: "export const IsOkTypeGuard = 1;",
        filename: "/r/apps/api/src/session/type-guard/is-ok.type-guard.ts",
        options: [{ suffixKinds: ["type-guard"] }],
      },
      {
        code: "export const Anything = 1;",
        filename: "/r/apps/api/src/main.ts",
        options: [{ entryFiles: ["apps/api/src/main.ts"] }],
      },
    ],
    invalid: [
      {
        code: "export const Book = 1;",
        filename: "/r/apps/api/src/session/use-case/book.use-case.ts",
        options: [{ suffixKinds: ["use-case"] }],
        errors: [{ message: /ends in UseCase/ }],
      },
      {
        code: "export const IsOk = 1;",
        filename: "/r/apps/api/src/session/type-guard/is-ok.type-guard.ts",
        options: [{ suffixKinds: ["type-guard"] }],
        errors: [{ message: /ends in TypeGuard/ }],
      },
      {
        code: "export const Anything = 1;",
        filename: "/r/apps/api/src/main.ts",
        errors: 1,
      },
    ],
  },
);

createRuleTester().run(
  "export-matches-file-name enum, interface and type",
  exportMatchesFileNameRule,
  {
    valid: [
      at(
        "packages/core/src/game/enum/difficulty.enum.ts",
        "export enum DifficultyEnum { EASY = 'Easy' }",
      ),
      at(
        "packages/core/src/game/interface/puzzle.interface.ts",
        "export interface PuzzleInterface { readonly grid: string }",
      ),
      {
        code: "export interface Puzzle { readonly grid: string }",
        filename: "/r/packages/core/src/game/interface/puzzle.interface.ts",
        options: [{ suffixKinds: ["schema"] }],
      },
    ],
    invalid: [
      {
        ...at(
          "packages/core/src/game/enum/difficulty.enum.ts",
          "export enum Difficulty { EASY = 'Easy' }",
        ),
        errors: [{ message: /the name ends in Enum/ }],
      },
      {
        ...at(
          "packages/core/src/game/interface/puzzle.interface.ts",
          "export interface Puzzle { readonly grid: string }",
        ),
        errors: [{ message: /the name ends in Interface/ }],
      },
      {
        ...at("packages/core/src/game/type/step.type.ts", "export type Step = string;"),
        errors: [{ message: /the name ends in Type/ }],
      },
    ],
  },
);
