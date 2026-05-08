# Cat-Loaf-Rater

A simple site for sharing cats loafing with the option to rate the cat.

Instagram-style cat loaf rating app. Users sign in with Google, upload cat loaf photos for admin review, and rate approved photos from 1 to 10. No comments.

## Current MVP

- Google OAuth login through NextAuth
- Optional email allowlist for the first test group
- Admin-only moderation queue
- Pending, approved, and denied photo states
- One rating per user per photo, editable by rating again
- Server-side upload checks for size and image type
- Sharp-based image decoding, resizing, EXIF stripping, and WebP re-encoding
- SQLite data model through Prisma
- Local image storage in `public/uploads`

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in the values:

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Create Google OAuth credentials in Google Cloud Console:

   - Application type: Web application
   - Authorized JavaScript origin: `http://localhost:3000`
   - Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`

4. Generate a local auth secret:

   ```bash
   openssl rand -base64 32
   ```

   Put that value in `NEXTAUTH_SECRET`.

5. Initialize the database:

   ```bash
   npm run db:push
   ```

   If Prisma's Windows schema engine fails locally, use the fallback initializer:

   ```bash
   npm run db:init
   ```

6. Start the app:

   ```bash
   npm run dev
   ```

7. Open `http://localhost:3000`.

## Access Controls

`ALLOWED_EMAILS` is comma-separated. If it is empty, any Google account can sign in. For the first 20-user test, set it explicitly:

```env
ALLOWED_EMAILS="friend1@gmail.com,friend2@gmail.com"
```

`ADMIN_EMAILS` controls who can approve or deny uploads:

```env
ADMIN_EMAILS="you@gmail.com"
```

## Upload Safety

Uploaded files are treated as untrusted. The server:

- allows only JPG, PNG, and WebP MIME types
- rejects files larger than 5 MB
- decodes the upload as an image with Sharp
- rejects invalid or tiny images
- strips metadata by re-encoding
- resizes large images
- stores a new generated filename

This lowers risk, but do not treat local uploads as perfect security isolation. If the app grows, move images off your PC to object storage such as Cloudflare R2, S3, Supabase Storage, or another managed bucket.

## Scaling Path

Good next upgrades:

- Replace local SQLite with Postgres
- Replace local uploads with object storage
- Add invite codes or admin-approved signup
- Add per-user upload limits and rate limits
- Add automated moderation as an assist before manual approval
- Add audit history for admin decisions
