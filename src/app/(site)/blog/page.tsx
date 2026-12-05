import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

export const metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Journal"
        title="Notes about the notebook."
        lede="These posts explain millimeters, filename notes, and the compare flag. They do not tell you what to do for a wound."
      />
      <div className="grid-2">
        {posts.map((post) => (
          <article key={post.id} className="card">
            <p className="kicker">{formatDay(post.publishedAt)}</p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
            <p className="muted">{post.authorName}</p>
          </article>
        ))}
      </div>
      {posts.length === 0 ? <p>No posts are published yet.</p> : null}
    </article>
  );
}
