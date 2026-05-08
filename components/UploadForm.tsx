"use client";

import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useRef, useState } from "react";

export function UploadForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [fileName, setFileName] = useState("");

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    setFileName(event.target.files?.[0]?.name ?? "");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || complete) return;

    setBusy(true);
    setStatus("");
    setError("");

    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/photos", {
      method: "POST",
      body: formData
    });

    setBusy(false);

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      setError(body?.error ?? "Upload failed.");
      return;
    }

    event.currentTarget.reset();
    setFileName("");
    setComplete(true);
    setStatus("Posted for review. An admin will approve or deny it before it appears in the feed.");
    router.refresh();
  }

  function uploadAnother() {
    formRef.current?.reset();
    setComplete(false);
    setStatus("");
    setError("");
    setFileName("");
  }

  return (
    <form ref={formRef} className={complete ? "upload-complete" : ""} onSubmit={submit}>
      <div className="field">
        <label htmlFor="title">Loaf title</label>
        <input disabled={busy || complete} id="title" name="title" maxLength={80} placeholder="Cinnamon roll mode" />
      </div>
      <div className="field">
        <label htmlFor="image">Cat loaf photo</label>
        <label className="file-drop" htmlFor="image">
          <span>{fileName || "Choose JPG, PNG, or WebP"}</span>
        </label>
        <input
          className="file-input"
          disabled={busy || complete}
          id="image"
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={chooseFile}
          required
        />
      </div>
      <div className="actions">
        <button disabled={busy || complete} type="submit">
          {busy ? "Uploading..." : complete ? "Submitted" : "Post for review"}
        </button>
        {complete && (
          <button className="secondary" onClick={uploadAnother} type="button">
            Upload another
          </button>
        )}
      </div>
      {status && <p className="notice">{status}</p>}
      {error && <p className="error">{error}</p>}
    </form>
  );
}
