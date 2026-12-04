"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <h2 className="text-status-danger-fg text-xl font-bold">
        Something went wrong in Seller Hub
      </h2>
      <p className="text-text-muted max-w-sm text-sm">
        {error.message || "An unexpected error occurred."}
      </p>
      <Button onClick={() => reset()} className="bg-action-primary text-on-action-primary">
        Try again
      </Button>
    </div>
  );
}
