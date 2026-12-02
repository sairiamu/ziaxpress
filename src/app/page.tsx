import { APP_NAME } from "@/config/app";

export default function Home() {
  return (
    <div className="bg-bg-page flex flex-1 flex-col items-center justify-center px-4 font-sans">
      <main className="bg-bg-surface border-border-default flex w-full max-w-xl flex-col items-center justify-center rounded-xl border px-8 py-16 text-center shadow-md">
        <span className="mb-4 rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
          Phase 0 Foundation
        </span>
        <h1 className="text-text-primary mb-3 text-4xl font-bold tracking-tight">{APP_NAME}</h1>
        <p className="text-text-muted mb-6 text-lg">
          Multi-vendor marketplace for Tanzania. Coming soon.
        </p>
        <div className="text-text-muted text-sm">
          Secured with strict authorization, Supabase, and RLS.
        </div>
      </main>
    </div>
  );
}
