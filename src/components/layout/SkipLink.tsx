/** First focusable element on the page; visible only while focused. */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only rounded-md bg-navy-900 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-12 focus:items-center focus:px-5"
    >
      Skip to main content
    </a>
  );
}
