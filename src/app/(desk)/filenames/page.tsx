import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { measureWhere, woundWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Filenames" };

export default async function FilenamesPage() {
  const user = await requireUser();
  const [wounds, measures] = await Promise.all([
    prisma.wound.findMany({ where: { ...woundWhere(user), photoFilename: { not: "" } }, orderBy: { label: "asc" } }),
    prisma.measure.findMany({
      where: { ...measureWhere(user), photoFilename: { not: "" } },
      include: { wound: true },
      orderBy: { recordedOn: "desc" },
    }),
  ]);
  return (
    <>
      <PageIntro
        kicker="Filenames"
        title="Picture names you typed."
        lede="Each row is a filename note. The picture is not on this server and is not passed to a vision model."
      />
      <h2>On notebooks</h2>
      {wounds.length === 0 ? <p>No notebook filename yet.</p> : null}
      <ul>
        {wounds.map((wound) => (
          <li key={wound.id}>
            <Link href={`/wounds/${wound.id}`}>{wound.label}</Link> · {wound.photoFilename}
          </li>
        ))}
      </ul>
      <h2>On lengths</h2>
      {measures.length === 0 ? <p>No length filename yet.</p> : null}
      <ul>
        {measures.map((row) => (
          <li key={row.id}>
            <Link href={`/measures/${row.id}`}>{row.mm} mm</Link> · {row.wound.label} · {row.photoFilename}
          </li>
        ))}
      </ul>
    </>
  );
}
