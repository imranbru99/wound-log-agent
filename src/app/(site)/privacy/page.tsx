import { PageIntro } from "@/components/bits";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Privacy"
        title="What the notebook keeps."
        lede="Measure Note stores the account you create and the lengths you type. It does not store an uploaded photograph."
      />
      <p>
        An account holds a name, email, password hash, optional phone and address, and a preference for notices when a length
        is longer than the previous entry. A wound notebook holds a label, a site word, a start date, a logging status, a note,
        and an optional filename. A length holds millimeters, a time, a note, a filename, and a compare mark.
      </p>
      <p>
        The filename is text. The picture file never enters this server, and no vision model reads it. CSV export downloads the
        same text you can already see on the desk.
      </p>
      <p>
        Audit rows record who signed in and who changed a notebook, a length, a role, or a setting. Admins can read that trail.
        Staff cannot delete your account. You can ask the desk, through the contact form, what is stored under your email.
      </p>
      <p>Session cookies are signed with jose and last seven days. Passwords are hashed with bcrypt.</p>
    </article>
  );
}
