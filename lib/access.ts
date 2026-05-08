export function parseEmailList(value?: string) {
  return new Set(
    (value ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

export function isAllowedEmail(email?: string | null) {
  if (!email) return false;

  const allowedEmails = parseEmailList(process.env.ALLOWED_EMAILS);
  return allowedEmails.size === 0 || allowedEmails.has(email.toLowerCase());
}

export function isAdminEmail(email?: string | null) {
  if (!email) return false;

  return parseEmailList(process.env.ADMIN_EMAILS).has(email.toLowerCase());
}
