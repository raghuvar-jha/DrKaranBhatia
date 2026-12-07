"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AdminError({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="rounded-lg border border-line bg-white p-6">
      <h1 className="text-h3">This didn&apos;t load</h1>
      <p className="mt-1 mb-5 text-muted">
        The database may be out of reach. Please try again.
      </p>
      <Button icon={RotateCw} onClick={() => retry()}>
        Try again
      </Button>
    </div>
  );
}
