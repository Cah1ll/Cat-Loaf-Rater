"use client";

import { signIn } from "next-auth/react";

export function LoginButton() {
  return (
    <button className="google-button" onClick={() => signIn("google", { callbackUrl: "/" })}>
      <span className="google-mark">G</span>
      Continue with Google
    </button>
  );
}
