import type { ZodType } from "zod";
import { stripUnverified } from "./todo-verify";

/**
 * Publishable records from src/data, for when there's no database. The same
 * rules as for seeding apply: unverified values are left out, and so are records
 * that need them. `drafts` adds unpublished records, for previewing in development.
 */
export function seedRecords<T extends { isPublished: boolean; order: number }>(
  schema: ZodType<T>,
  records: readonly unknown[],
  { drafts = false } = {},
): (T & { id: string })[] {
  return records
    .flatMap((record, index) => {
      const parsed = schema.safeParse(stripUnverified(record).value);
      if (!parsed.success || (!parsed.data.isPublished && !drafts)) return [];
      return [{ ...parsed.data, id: `seed-${index}` }];
    })
    .sort((a, b) => a.order - b.order);
}
