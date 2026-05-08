"use client";

import { useState } from "react";

export function RatingControls({ photoId, initialValue }: { photoId: string; initialValue: number | null }) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState("");

  async function rate(nextValue: number) {
    setValue(nextValue);
    setError("");

    const response = await fetch("/api/ratings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoId, value: nextValue })
    });

    if (!response.ok) {
      setValue(value);
      const body = await response.json().catch(() => null);
      setError(body?.error ?? "Could not save rating.");
    }
  }

  return (
    <>
      <div className="rating-row" aria-label="Rate this loaf from 1 to 10">
        {Array.from({ length: 10 }, (_, index) => index + 1).map((rating) => (
          <button
            className={value === rating ? "active" : ""}
            key={rating}
            onClick={() => rate(rating)}
            type="button"
            aria-label={`Rate ${rating}`}
          >
            {rating}
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
    </>
  );
}
