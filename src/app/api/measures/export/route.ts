import { NextResponse } from "next/server";
import { canViewMeasure } from "@/lib/access";
import { compareLabel, isCompareMark } from "@/lib/compare";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { can } from "@/lib/permissions";
import { isSite, siteLabel } from "@/lib/sites";
import { getSessionUser } from "@/server/session";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") || "own";
  const mark = url.searchParams.get("mark") || "";
  const site = url.searchParams.get("site") || "";
  const where: Prisma.MeasureWhereInput = {};
  if (scope === "all") {
    if (!can(user, "export.measures") && !can(user, "measures.read.all")) {
      return new NextResponse("Not allowed", { status: 403 });
    }
  } else if (!canViewMeasure(user, user.id) && !can(user, "measures.read.own")) {
    return new NextResponse("Not allowed", { status: 403 });
  } else {
    where.userId = user.id;
  }
  if (mark) {
    if (!isCompareMark(mark)) return new NextResponse("Unknown compare mark", { status: 400 });
    where.compareResult = mark;
  }
  if (site) {
    if (!isSite(site)) return new NextResponse("Unknown site word", { status: 400 });
    where.wound = { site };
  }
  const rows = await prisma.measure.findMany({
    where,
    include: { user: { select: { name: true, email: true } }, wound: { select: { label: true, site: true } } },
    orderBy: [{ recordedOn: "desc" }, { createdAt: "desc" }],
  });
  const csv = toCsv([
    ["recordedOn", "mm", "note", "photoFilename", "compareResult", "wound", "site", "person", "email"],
    ...rows.map((row) => [
      formatWhen(row.recordedOn),
      row.mm,
      row.note,
      row.photoFilename,
      compareLabel(row.compareResult),
      row.wound.label,
      siteLabel(row.wound.site),
      row.user.name,
      row.user.email,
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="measure-note-lengths.csv"',
    },
  });
}
