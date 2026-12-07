/** Marks a value in src/data that the client still has to confirm. */
export const TODO_VERIFY = "TODO_VERIFY";

/**
 * Removes TODO_VERIFY values so they never reach the database. A list or object
 * left with nothing in it is removed too, which keeps a re-seed from wiping
 * content that was filled in later.
 */
export function stripUnverified<T>(value: T, path = "") {
  const unverified: string[] = [];
  const result = strip(value, path);
  return { value: result as Partial<T>, unverified };

  function strip(node: unknown, at: string): unknown {
    if (node === TODO_VERIFY) {
      unverified.push(at);
      return undefined;
    }
    if (Array.isArray(node)) {
      const kept = node
        .map((item, index) => strip(item, `${at}[${index}]`))
        .filter((item) => item !== undefined);
      return node.length > 0 && kept.length === 0 ? undefined : kept;
    }
    if (typeof node === "object" && node !== null) {
      const entries = Object.entries(node);
      const kept = entries
        .map(([key, item]) => [key, strip(item, at ? `${at}.${key}` : key)])
        .filter(([, item]) => item !== undefined);
      return entries.length > 0 && kept.length === 0
        ? undefined
        : Object.fromEntries(kept);
    }
    return node;
  }
}
