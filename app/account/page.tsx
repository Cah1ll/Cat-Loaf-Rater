import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/LogoutButton";
import { requireSession } from "@/lib/session";

export default async function AccountPage() {
  const session = await requireSession();
  if (!session) redirect("/login");

  return (
    <section className="settings-layout single">
      <div className="auth-panel account-panel">
        <span className="avatar avatar-large">{(session.user.name || session.user.email || "U").charAt(0).toUpperCase()}</span>
        <p className="eyebrow">Signed in</p>
        <h1>Account</h1>
        <p>{session.user.email}</p>
        <p>Role: {session.user.role.toLowerCase()}</p>
        <LogoutButton />
      </div>
    </section>
  );
}
