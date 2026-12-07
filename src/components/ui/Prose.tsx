import { Fragment, type ReactNode } from "react";

/** The Markdown that content uses: paragraphs, "- " lists and **bold**. */
export function Prose({ children }: { children: string }) {
  return (
    <div className="max-w-[68ch] space-y-4">
      {children
        .trim()
        .split(/\n\s*\n/)
        .map((block, index) => {
          const lines = block.split("\n");
          return lines.every((line) => /^\s*[-*] /.test(line)) ? (
            <ul key={index} className="list-disc space-y-2 pl-5">
              {lines.map((line) => (
                <li key={line}>{bold(line.replace(/^\s*[-*] /, ""))}</li>
              ))}
            </ul>
          ) : (
            <p key={index}>{bold(block)}</p>
          );
        })}
    </div>
  );
}

function bold(text: string): ReactNode[] {
  return text
    .split(/\*\*(.+?)\*\*/)
    .map((part, index) =>
      index % 2 ? (
        <strong key={index}>{part}</strong>
      ) : (
        <Fragment key={index}>{part}</Fragment>
      ),
    );
}
