import Link from "next/link";
import { MarkPill } from "@/components/bits";
import { formatWhen } from "@/lib/format";
import { siteLabel } from "@/lib/sites";

export type MeasureRow = {
  id: string;
  mm: number;
  note: string;
  recordedOn: Date;
  photoFilename: string;
  compareResult: string;
  wound: { label: string; site: string };
  user?: { name: string };
};

export function MeasureTable({ rows, base, showPerson }: { rows: MeasureRow[]; base: string; showPerson?: boolean }) {
  if (!rows.length) return <p>No lengths in this view.</p>;
  return (
    <div className="table-wrap">
      <table className="data">
        <thead>
          <tr>
            <th>When</th>
            <th>mm</th>
            <th>Wound</th>
            <th>Site</th>
            <th>Mark</th>
            <th>Filename</th>
            <th>Note</th>
            {showPerson ? <th>Person</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`${base}/${row.id}`}>{formatWhen(row.recordedOn)}</Link>
              </td>
              <td>{row.mm}</td>
              <td>{row.wound.label}</td>
              <td>{siteLabel(row.wound.site)}</td>
              <td>
                <MarkPill mark={row.compareResult} />
              </td>
              <td>{row.photoFilename || "—"}</td>
              <td>{row.note || "—"}</td>
              {showPerson ? <td>{row.user?.name || "—"}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
