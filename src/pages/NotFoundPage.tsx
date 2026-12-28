import { Link } from "react-router";
import { Header } from "@/components";

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-ground text-ink">
      <Header />
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6">
        <p className="font-numeric text-small text-muted">404</p>
        <h1 className="text-h1 text-ink">Page not found</h1>
        <p className="max-w-xl text-body text-muted">
          The route you requested does not exist in Eigenfolio.
        </p>
        <div>
          <Link
            to="/"
            className="focus-ring inline-flex min-h-11 items-center rounded-input bg-control px-4 py-2 text-small font-medium text-surface no-underline hover:opacity-90"
          >
            Return home
          </Link>
        </div>
      </main>
    </div>
  );
}
