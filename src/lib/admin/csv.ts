/**
 * Rows as a file for Excel. The mark at the start makes it read Hindi correctly.
 */
export function toCsv(rows: (string | number | null | undefined)[][]) {
  return `\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
}

function cell(value: string | number | null | undefined) {
  let text = String(value ?? "");
  // What patients type mustn't run as a formula.
  if (/^\s*[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
