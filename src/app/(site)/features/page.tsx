import { PageIntro } from "@/components/bits";

export const metadata = { title: "Features" };

const FEATURES = [
  ["Length slips", "Type millimeters, a time, and a note. The row stays attached to one wound notebook."],
  ["Clinic sentence", "If the latest length is greater than the previous entry, the page says to contact your clinic."],
  ["Filename notes", "Remember a picture by its filename. Nothing is uploaded and nothing is scanned."],
  ["Site words", "Group notebooks with a location word such as leg or hand. The word is a label, not a map of care."],
  ["CSV", "Download your lengths, or, with the export permission, every length on the install."],
  ["WOUND_COMPARE", "A job rewrites stored compare marks when compareEnabled is on and skips them when it is off."],
  ["Roles", "Admin, staff, and member. Staff cannot edit roles or delete users."],
  ["Audit", "Sign-ins, edits, and compare runs leave a short trail an admin can read."],
  ["Journal", "Public posts explain the notebook. They do not describe treatment."],
];

export default function FeaturesPage() {
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Features"
        title="A notebook, a ruler, and one sentence."
        lede="Measure Note is deliberately small. The features below are the ones that keep a length honest."
      />
      <div className="grid-3">
        {FEATURES.map(([title, body]) => (
          <article key={title} className="card">
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </article>
  );
}
