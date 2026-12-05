import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Journal desk" };

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("blog.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <>
      <PageIntro kicker="Journal" title="Posts about the notebook." lede="Keep the writing on lengths, filenames, and the compare flag." />
      <Flash saved={query.saved} />
      <p><Link className="btn" href="/admin/blog/new">New post</Link></p>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr><th>Title</th><th>Published</th><th>Updated</th></tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td><Link href={`/admin/blog/${post.id}`}>{post.title}</Link></td>
                <td>{post.published ? "Yes" : "Draft"}</td>
                <td>{formatDay(post.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
