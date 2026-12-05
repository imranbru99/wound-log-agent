import { PageIntro } from "@/components/bits";

export const metadata = { title: "Filename notes" };

export default function FilenamePage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Filenames"
        title="A name for a picture you keep elsewhere."
        lede="The photo field is a filename note. Measure Note does not upload the image and does not run a vision model."
      />
      <p>
        A valid note looks like left-shin-02.jpg. Letters, numbers, dots, hyphens, and underscores are allowed. Folders,
        slashes, and web addresses are not. Leave the field blank if you have no filename to remember.
      </p>
      <p>
        The office filename register is the same idea: a label, a filename, and a sentence about why it is there. There is
        no file picker on any page.
      </p>
    </article>
  );
}
