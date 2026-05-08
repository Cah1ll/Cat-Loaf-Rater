import Image from "next/image";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { RatingControls } from "@/components/RatingControls";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  const [photos, pendingCount, totalRatings] = await Promise.all([
    prisma.photo.findMany({
      where: { status: "APPROVED" },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        ratings: { select: { userId: true, value: true } }
      }
    }),
    session ? prisma.photo.count({ where: { userId: session.user.id, status: "PENDING" } }) : Promise.resolve(0),
    prisma.rating.count()
  ]);
  const displayName = session?.user.name || session?.user.email || "Guest";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="social-layout">
      <aside className="left-rail">
        <div className="rail-card profile-card">
          <span className="avatar avatar-large">{initial}</span>
          <div>
            <p className="profile-name">{displayName}</p>
            <p className="meta">{session ? "Ready to rate" : "Browsing as guest"}</p>
          </div>
        </div>
        <nav className="rail-nav">
          <Link href="/">Feed</Link>
          <Link href={session ? "/upload" : "/login"}>Post a loaf</Link>
          {session?.user.role === "ADMIN" && <Link href="/admin">Review queue</Link>}
        </nav>
      </aside>

      <section className="feed-column">
        <div className="composer-card">
          <div className="avatar">{initial}</div>
          <Link className="composer-input" href={session ? "/upload" : "/login"}>
            {session ? "Post a cat loaf for review" : "Sign in to post and rate"}
          </Link>
          <Link className="button compact" href={session ? "/upload" : "/login"}>
            Post
          </Link>
        </div>

        {photos.length === 0 ? (
          <section className="empty-state feed-empty">
            <h2>No approved loaves yet</h2>
            <p>Approved posts will appear in this feed with ratings only.</p>
          </section>
        ) : (
          <section className="feed">
            {photos.map((photo) => {
              const average =
                photo.ratings.length === 0
                  ? null
                  : photo.ratings.reduce((sum, rating) => sum + rating.value, 0) / photo.ratings.length;
              const currentUserRating = photo.ratings.find((rating) => rating.userId === session?.user.id)?.value;
              const owner = photo.user.name || photo.user.email || "Loaf Rater user";
              const ownerInitial = owner.charAt(0).toUpperCase();

              return (
                <article className="photo-card" key={photo.id}>
                  <div className="post-header">
                    <span className="avatar">{ownerInitial}</span>
                    <div>
                      <p className="photo-title">{photo.title || "Untitled loaf"}</p>
                      <p className="meta">Posted by {owner}</p>
                    </div>
                  </div>
                  <Image src={photo.imageUrl} alt={photo.title || "Cat loaf"} width={900} height={900} />
                  <div className="photo-body">
                    <div className="score-line">
                      <strong>{average ? average.toFixed(1) : "New"}</strong>
                      <span>{average ? `${photo.ratings.length} ratings` : "Be the first to rate"}</span>
                    </div>
                    {session ? (
                      <RatingControls photoId={photo.id} initialValue={currentUserRating ?? null} />
                    ) : (
                      <Link className="subtle-link" href="/login">
                        Sign in to rate this loaf
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </section>

      <aside className="right-rail">
        <div className="rail-card">
          <p className="rail-label">Today</p>
          <div className="stat-row">
            <span>Approved loaves</span>
            <strong>{photos.length}</strong>
          </div>
          <div className="stat-row">
            <span>Total ratings</span>
            <strong>{totalRatings}</strong>
          </div>
          {session && (
            <div className="stat-row">
              <span>Your pending</span>
              <strong>{pendingCount}</strong>
            </div>
          )}
        </div>
        <div className="rail-card">
          <p className="rail-label">House rules</p>
          <p className="rail-copy">Cats only. Admins review every upload before it reaches the feed.</p>
        </div>
      </aside>
    </div>
  );
}
