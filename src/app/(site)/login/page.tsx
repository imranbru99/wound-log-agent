import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { LoginForm } from "@/components/forms";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const query = await searchParams;
  const next = query.next && query.next.startsWith("/") && !query.next.startsWith("//") ? query.next : "/dashboard";
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro kicker="Sign in" title="Open your millimeter notebook." lede="Use the email and password for this install." />
      <LoginForm next={next} />
      <p>
        New here? <Link href="/register">Open a notebook</Link>
      </p>
    </article>
  );
}
