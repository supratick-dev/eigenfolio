import { Link, useLocation } from "react-router";
import { OwlThemeSwitch } from "@/components/Owl";

export function Header() {
  const { pathname } = useLocation();

  return (
    <header className="border-b border-hairline bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="focus-ring rounded-input px-1 py-0.5 text-h3 text-ink no-underline hover:text-control"
          >
            Eigenfolio
          </Link>
          <nav aria-label="Primary" className="flex items-center gap-4">
            <Link
              to="/workspace"
              aria-current={pathname === "/workspace" ? "page" : undefined}
              className={`focus-ring rounded-input px-2 py-1 text-small no-underline transition-colors ${
                pathname === "/workspace"
                  ? "text-control font-medium"
                  : "text-muted hover:text-ink"
              }`}
            >
              Workspace
            </Link>
          </nav>
        </div>

        <OwlThemeSwitch />
      </div>
    </header>
  );
}
