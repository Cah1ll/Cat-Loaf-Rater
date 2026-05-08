import { redirect } from "next/navigation";
import Image from "next/image";
import { AdminReviewControls } from "@/components/AdminReviewControls";
import { prisma } from "@/lib/db";
import { requireAdminSession } from "@/lib/session";

export default async function AdminPage() {
  const session = await requireAdminSession();
  if (!session) redirect("/");

  const pendingPhotos = await prisma.photo.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    include: {
      user: { select: { name: true, email: true } }
    }
  });

  return (
    <>
      <section className="page-head compact-head">
        <div>
          <p className="eyebrow">Moderation queue</p>
          <h1>Review posts.</h1>
        </div>
      </section>

      {pendingPhotos.length === 0 ? (
        <section className="empty-state">
          <h2>Queue is clear</h2>
          <p>Pending uploads will appear here before reaching the feed.</p>
        </section>
      ) : (
        <section className="moderation-list">
          {pendingPhotos.map((photo) => (
            <article className="moderation-card" key={photo.id}>
              <Image src={photo.imageUrl} alt={photo.title || "Pending cat loaf"} width={800} height={800} />
              <div className="moderation-body">
                <h2>{photo.title || "Untitled loaf"}</h2>
                <p className="meta">Uploaded by {photo.user.email || photo.user.name || "unknown user"}</p>
                <AdminReviewControls photoId={photo.id} />
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
