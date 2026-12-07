export type CountUpParts = {
  prefix: string;
  target: number;
  suffix: string;
  /** Renders a number in the same style as the original string. */
  format: (value: number) => string;
};

/** Splits a string such as "45,000+" into its number and the text around it. */
export function parseCountUp(text: string): CountUpParts | null {
  const match = /\d[\d,]*(?:\.\d+)?/.exec(text);
  if (!match) return null;

  // Leave a trailing comma to the suffix: "15, and counting".
  const number = match[0].replace(/,+$/, "");
  const prefix = text.slice(0, match.index);
  const suffix = text.slice(match.index + number.length);
  const decimals = number.split(".")[1]?.length ?? 0;
  const usesLakhs = /\d,\d{2},\d{3}/.test(number);

  const formatter = new Intl.NumberFormat(usesLakhs ? "en-IN" : "en-US", {
    useGrouping: number.includes(","),
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return {
    prefix,
    target: Number(number.replaceAll(",", "")),
    suffix,
    format: (value) => `${prefix}${formatter.format(value)}${suffix}`,
  };
}
