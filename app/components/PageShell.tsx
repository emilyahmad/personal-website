import { Link } from "react-router";

/**
 * Layout shared by the pages linked from the home page menu: "emily ahmad" (linking home) with the page's
 * name under it as a file-tree path, then the page's content.
 */
export function PageShell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-white px-6 py-6 sm:px-12">
      <div className="mx-auto max-w-4xl">
        <Link to="/" className="text-xl tracking-tight hover:underline sm:text-2xl">
          emily ahmad
        </Link>
        <h1 className="mt-1 text-lg whitespace-pre sm:text-xl">
          <span aria-hidden="true">└── </span>
          {label}
        </h1>
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
