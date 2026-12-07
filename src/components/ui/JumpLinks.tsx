/** Chips that jump to the parts of a page. They scroll sideways on phones. */
export function JumpLinks({
  label,
  links,
}: {
  label: string;
  links: { href: string; label: string }[];
}) {
  return (
    <nav
      aria-label={label}
      className="-mx-5 mt-6 overflow-x-auto px-5 md:mx-0 md:px-0"
    >
      <ul className="flex w-max gap-2 py-1 md:w-auto md:flex-wrap">
        {links.map(({ href, label }) => (
          <li key={href}>
            <a
              href={href}
              className="flex min-h-12 items-center rounded-full border border-line bg-white px-4 text-small font-semibold text-navy-900 hover:border-primary-500 hover:text-primary-600"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
