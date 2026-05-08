import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Providers } from "@/app/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Loaf Rater",
  description: "Rate cat loaves from 1 to 10."
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  const displayName = session?.user.name || session?.user.email || "User";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <html lang="en">
      <body>
        <Providers>
          <header className="topbar">
            <div className="topbar-inner">
              <Link className="brand" href="/">
                <span className="brand-mark">LR</span>
                <span>Loaf Rater</span>
              </Link>
              <div className="search-pill" aria-hidden="true">
                Search loaves
              </div>
              <nav className="nav">
                <Link href="/">Feed</Link>
                {session && <Link href="/upload">Post</Link>}
                {session?.user.role === "ADMIN" && <Link href="/admin">Review</Link>}
                {session ? (
                  <Link className="avatar-link" href="/account" aria-label="Account">
                    <span className="avatar">{initial}</span>
                  </Link>
                ) : (
                  <Link href="/login">Login</Link>
                )}
              </nav>
            </div>
          </header>
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  );
}
