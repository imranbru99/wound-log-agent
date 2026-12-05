import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { RegisterForm } from "@/components/forms";

export const metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Register"
        title="Start a personal notebook."
        lede="You will be able to log your own lengths. Role edits and account deletion stay with an admin."
      />
      <RegisterForm />
      <p>
        Already registered? <Link href="/login">Sign in</Link>
      </p>
    </article>
  );
}
