"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminReviewControls({ photoId }: { photoId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function review(status: "APPROVED" | "DENIED") {
    setBusy(true);
    setError("");

    const response = await fetch(`/api/admin/photos/${photoId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });

    setBusy(false);

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      setError(body?.error ?? "Could not update photo.");
      return;
    }

    router.refresh();
  }

  return (
    <>
      <div className="actions">
        <button disabled={busy} onClick={() => review("APPROVED")} type="button">
          Approve
        </button>
        <button className="danger" disabled={busy} onClick={() => review("DENIED")} type="button">
          Deny
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </>
  );
}
