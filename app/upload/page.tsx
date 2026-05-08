import Image from "next/image";
import { redirect } from "next/navigation";
import { UploadForm } from "@/components/UploadForm";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";

export default async function UploadPage() {
  const session = await requireSession();
  if (!session) redirect("/login");

  const recentPhotos = await prisma.photo.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 5
  });

  return (
    <div className="settings-layout">
      <section className="form-panel">
        <p className="eyebrow">New post</p>
        <h1>Post a loaf.</h1>
        <p>Your photo goes to review first. Approved posts appear in the feed for ratings.</p>
        <UploadForm />
      </section>

      <aside className="rail-card upload-status-card">
        <p className="rail-label">Recent submissions</p>
        {recentPhotos.length === 0 ? (
          <p className="rail-copy">Your uploads will show here after submission.</p>
        ) : (
          <div className="mini-list">
            {recentPhotos.map((photo) => (
              <div className="mini-row" key={photo.id}>
                <Image src={photo.imageUrl} alt={photo.title || "Submitted loaf"} width={80} height={80} />
                <div>
                  <p>{photo.title || "Untitled loaf"}</p>
                  <span className={`status-pill status-${photo.status.toLowerCase()}`}>{photo.status.toLowerCase()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
