import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <PageIntro
        kicker="Not allowed"
        title="This page is closed to your role."
        lede="Members keep their own millimeter notebook. Editing roles and deleting accounts stay with admins. Staff can work the rest of the office."
      />
      <Link className="btn" href="/dashboard">
        Back to your notebook
      </Link>
    </main>
  );
}
