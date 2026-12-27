import { Link } from "react-router";
import { Header } from "@/components";

export function WorkspacePage() {
  return (
    <div className="min-h-screen bg-ground text-ink">
      <Header />
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6">
        <div className="inline-flex items-center rounded-input border border-hairline bg-surface px-3 py-1 text-micro text-muted">
          In progress
        </div>
        <h1 className="text-h1 text-ink">Workspace</h1>
        <p className="max-w-xl text-body text-muted">
          Interactive chapter plates are currently being built. In the meantime,
          explore the live linear-transformation demo on the landing page.
        </p>
        <div>
          <Link
            to="/"
            className="focus-ring inline-flex min-h-11 items-center rounded-input border border-hairline bg-surface px-4 py-2 text-small font-medium text-ink no-underline hover:border-control"
          >
            Back to Eigenfolio
          </Link>
        </div>
      </main>
    </div>
  );
}
