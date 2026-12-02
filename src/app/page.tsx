export default function Home() {
  return (
    <div className="bg-bg-page flex flex-1 flex-col items-center justify-center font-sans">
      <main className="bg-bg-surface border-border-default my-8 flex w-full max-w-3xl flex-1 flex-col items-center justify-between rounded-lg border px-16 py-32 shadow-md sm:items-start">
        <div className="flex items-center gap-3">
          <span className="text-text-primary text-2xl font-bold">ZiaXpress</span>
          <span className="rounded bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700">
            Phase 0 Foundation
          </span>
        </div>
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="text-text-primary max-w-md text-3xl leading-10 font-semibold tracking-tight">
            Multi-vendor marketplace foundation for Tanzania is ready.
          </h1>
          <p className="text-text-muted max-w-md text-lg leading-8">
            Configured with strict TypeScript, design tokens, security policies, shared utilities,
            and automated tooling.
          </p>
        </div>
        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          <a
            className="bg-action-primary text-on-action-primary hover:bg-action-primary-hover flex h-12 w-full items-center justify-center gap-2 rounded-md px-5 transition-colors md:w-48"
            href="docs/00_START_HERE.md"
          >
            Project Docs
          </a>
          <a
            className="border-border-strong text-text-primary hover:bg-bg-page flex h-12 w-full items-center justify-center rounded-md border px-5 transition-colors md:w-48"
            href="https://nextjs.org/docs"
            target="_blank"
            rel="noopener noreferrer"
          >
            Next.js Docs
          </a>
        </div>
      </main>
    </div>
  );
}
