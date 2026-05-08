import { LoginButton } from "@/components/LoginButton";

const errorMessages: Record<string, string> = {
  AccessDenied: "This Google account is not on the invite list.",
  OAuthSignin: "Google sign-in could not start. Check your Google OAuth client ID and secret.",
  OAuthCallback: "Google rejected the callback. Check the authorized redirect URI.",
  OAuthCreateAccount: "The account could not be created.",
  Callback: "The sign-in callback failed.",
  Configuration: "The auth provider is not configured yet."
};

export default async function LoginPage({ searchParams }: { searchParams?: Promise<{ error?: string }> }) {
  const error = (await searchParams)?.error;

  return (
    <section className="login-shell">
      <div className="login-copy">
        <p className="eyebrow">Private beta</p>
        <h1>Loaf scores, neatly served.</h1>
        <p>
          A quiet little feed for approved cat loaf photos and nothing else. Sign in with Google,
          post for review, and rate the finest forms from 1 to 10.
        </p>
        {error && <p className="error">{errorMessages[error] ?? "Sign-in failed. Check the auth setup."}</p>}
        <LoginButton />
      </div>

      <div className="login-art" aria-hidden="true">
        <div className="sunbeam sunbeam-one" />
        <div className="sunbeam sunbeam-two" />
        <div className="loaf-stage">
          <div className="loaf-shadow" />
          <div className="cat-loaf">
            <span className="ear left-ear" />
            <span className="ear right-ear" />
            <span className="face">
              <span className="eye left-eye" />
              <span className="eye right-eye" />
              <span className="nose" />
            </span>
            <span className="tail" />
          </div>
          <div className="score-bubble">9.7</div>
          <div className="rating-ticks">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
    </section>
  );
}
