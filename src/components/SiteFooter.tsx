import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/Logo";

const footerLink =
  "rounded-sm text-navy-foreground/80 underline-offset-4 transition-colors duration-150 hover:text-navy-foreground hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function SiteFooter({ signedIn }: { signedIn: boolean }) {
  return (
    <footer className="bg-navy text-navy-foreground print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo tone="white" className="h-9" />
          <p className="mt-4 max-w-xs text-sm text-navy-foreground/70">
            Local train tickets, booked online and paid from your prepaid balance.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium">
          <Link to="/" className={footerLink}>
            Home
          </Link>
          {signedIn ? (
            <Link to="/start" className={footerLink}>
              My pages
            </Link>
          ) : (
            <>
              <Link to="/register" className={footerLink}>
                Create account
              </Link>
              <Link to="/login" className={footerLink}>
                Log in
              </Link>
            </>
          )}
        </nav>
      </div>
    </footer>
  );
}
