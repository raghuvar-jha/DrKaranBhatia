import { ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/admin/actions";
import { SkipLink } from "@/components/layout/SkipLink";
import { Container } from "@/components/ui/Container";
import { requireAdmin } from "@/lib/admin/session";

const barLink =
  "flex min-h-12 items-center gap-2 rounded-md px-3 text-small font-semibold text-white/80 hover:bg-white/10 hover:text-white";

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <SkipLink />
      <header className="bg-navy-900 text-white">
        <Container className="flex flex-wrap items-center gap-x-2">
          <nav aria-label="Admin" className="mr-auto -ml-3 flex">
            <Link href="/admin/appointments" className={barLink}>
              Appointments
            </Link>
          </nav>
          <Suspense>
            <UserName />
          </Suspense>
          <a href="/" target="_blank" className={barLink}>
            <ExternalLink aria-hidden className="size-4" />
            <span className="max-sm:sr-only">View site</span>
          </a>
          <form action={logout}>
            <button type="submit" className={barLink}>
              <LogOut aria-hidden className="size-4" />
              <span className="max-sm:sr-only">Sign out</span>
            </button>
          </form>
        </Container>
      </header>
      <main id="main" tabIndex={-1} className="py-5 outline-none lg:py-8">
        <Container>{children}</Container>
      </main>
    </>
  );
}

async function UserName() {
  const { name } = await requireAdmin();
  return (
    <span className="truncate text-small text-white/70 max-md:hidden">
      {name}
    </span>
  );
}
