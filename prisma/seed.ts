import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";
import { enqueueWoundCompare, processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

function at(year: number, month: number, day: number, hour: number, minute: number) {
  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.measure.deleteMany();
  await prisma.wound.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Measure Note install, including role permissions, account deletion, the compare flag, and every notebook.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Office desk. Edit notebooks, run WOUND_COMPARE, and manage the journal. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Personal notebook. Log your own wound lengths in millimeters and read your own compare marks.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const staffPerms = await prisma.rolePermission.findMany({
    where: { roleId: staffRole.id },
    include: { permission: true },
  });
  const staffKeys = new Set(staffPerms.map((row) => row.permission.key));
  if (staffKeys.has("users.delete") || staffKeys.has("roles.write")) {
    throw new Error("Staff must not edit roles or delete users.");
  }

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@measurenote.test",
      passwordHash: adminHash,
      name: "Leila Hart",
      phone: "505-555-0148",
      address: "18 Kiln Lane, Santa Fe",
      roleId: adminRole.id,
    },
  });
  const staff = await prisma.user.create({
    data: {
      email: "staff@measurenote.test",
      passwordHash: staffHash,
      name: "Jonah Pell",
      phone: "505-555-0162",
      address: "18 Kiln Lane, Santa Fe",
      roleId: staffRole.id,
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@measurenote.test",
      passwordHash: userHash,
      name: "Mara Quinn",
      phone: "505-555-0190",
      address: "4 Clay Court, Santa Fe",
      roleId: userRole.id,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Measure Note" },
      { key: "supportEmail", value: "hello@measurenote.test" },
      { key: "notebookName", value: "Clay notebook" },
      { key: "compareEnabled", value: "true" },
    ],
  });

  const shin = await prisma.wound.create({
    data: {
      userId: member.id,
      label: "Left shin notebook",
      site: "leg",
      openedOn: at(2026, 12, 1, 12, 0),
      status: "tracking",
      note: "Logging the long edge only. No care notes belong in this field.",
      photoFilename: "left-shin-cover.jpg",
    },
  });
  const knuckle = await prisma.wound.create({
    data: {
      userId: staff.id,
      label: "Knuckle notebook",
      site: "hand",
      openedOn: at(2026, 12, 3, 12, 0),
      status: "tracking",
      note: "A single length so the first mark has an example.",
      photoFilename: "knuckle-cover.jpg",
    },
  });

  await prisma.measure.create({
    data: {
      woundId: shin.id,
      userId: member.id,
      mm: 18,
      note: "Ruler along the long edge.",
      recordedOn: at(2026, 12, 2, 9, 10),
      photoFilename: "left-shin-01.jpg",
      compareResult: "pending",
    },
  });
  await prisma.measure.create({
    data: {
      woundId: shin.id,
      userId: member.id,
      mm: 26,
      note: "Same edge, a longer reading.",
      recordedOn: at(2026, 12, 5, 8, 40),
      photoFilename: "left-shin-02.jpg",
      compareResult: "pending",
    },
  });
  await prisma.measure.create({
    data: {
      woundId: knuckle.id,
      userId: staff.id,
      mm: 11,
      note: "First length on this notebook.",
      recordedOn: at(2026, 12, 3, 15, 5),
      photoFilename: "knuckle-01.jpg",
      compareResult: "pending",
    },
  });

  await enqueueWoundCompare(admin.id, { woundId: shin.id });
  await enqueueWoundCompare(admin.id, { woundId: knuckle.id });
  const summary = await processDueJobs();
  if (summary.failed) throw new Error("Seeded WOUND_COMPARE jobs failed.");

  const memberMeasures = await prisma.measure.findMany({
    where: { userId: member.id },
    orderBy: { recordedOn: "asc" },
  });
  if (memberMeasures.length !== 2) throw new Error("Seed needs two measures on the member notebook.");
  if (!(memberMeasures[1].mm > memberMeasures[0].mm)) throw new Error("The second measure must be larger.");
  if (memberMeasures[0].compareResult !== "first") throw new Error("The first measure should be marked first.");
  if (memberMeasures[1].compareResult !== "larger") throw new Error("WOUND_COMPARE did not mark the second measure larger.");

  const notice = await prisma.notification.findFirst({
    where: { userId: member.id, body: { contains: "Contact your clinic" } },
  });
  if (!notice) throw new Error("Missing clinic notice for the longer length.");

  const later = new Date();
  later.setDate(later.getDate() + 3);
  await enqueueWoundCompare(admin.id, { woundId: shin.id }, later);

  await prisma.contactMessage.create({
    data: {
      name: "Helena Voss",
      email: "helena@example.com",
      subject: "Where does the clinic sentence appear?",
      message:
        "I want to confirm the notebook says to contact your clinic when the latest millimeters are greater than the previous entry, and that it does not list treatment steps.",
      userId: member.id,
    },
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "when-the-length-grows",
        title: "When the latest length is longer",
        excerpt: "If the newest millimeters are greater than the previous entry, the page says to contact your clinic. That is the whole sentence.",
        authorName: "Leila Hart",
        published: true,
        publishedAt: at(2026, 11, 18, 9, 0),
        content: article([
          "Measure Note looks at the newest length on a wound notebook and the entry recorded before it. When the newest number is greater, the page says to contact your clinic.",
          "The sentence does not name a product, a dressing, or a next step at home. It is a comparison of two numbers you typed.",
          "WOUND_COMPARE stores the mark longer when compareEnabled is on. If you turn the flag off, the job leaves stored marks unchanged. The page still reads the two millimeters.",
        ]),
      },
      {
        slug: "filename-notes",
        title: "A filename is not a photograph",
        excerpt: "Type left-shin-02.jpg if you want to remember a picture. The file stays on your device.",
        authorName: "Jonah Pell",
        published: true,
        publishedAt: at(2026, 11, 24, 11, 30),
        content: article([
          "The photo field accepts a filename. Letters, numbers, dots, hyphens, and underscores are enough. A slash is rejected because this notebook does not store a folder.",
          "Nothing is uploaded. No vision model looks at an image, because the image never arrives. The office register uses the same rule: a label, a filename, and a short note.",
          "Leave the field blank when you have no filename to keep. The length in millimeters is the record that matters.",
        ]),
      },
      {
        slug: "reading-millimeters",
        title: "Reading the millimeter marks",
        excerpt: "Type a whole number from 1 to 500. Measure Note does not convert that number into advice.",
        authorName: "Leila Hart",
        published: true,
        publishedAt: at(2026, 12, 1, 8, 15),
        content: article([
          "A millimeter is the small mark on a metric ruler. If you count 18 marks along the edge you are logging, you type 18. The next time you count 26, you type 26.",
          "Use the same edge if you want the comparison to be useful to you. The software only knows the numbers. It cannot see the ruler.",
          "The time on the row should be when you wrote the number down, and it cannot be in the future.",
        ]),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Elena Marsh",
        role: "Keeps a home notebook",
        quote: "I type the millimeters and a filename. When the second number was higher, the page told me to contact my clinic and stopped there.",
        sortOrder: 1,
      },
      {
        name: "Chris Adeyemi",
        role: "Shares a desk with a partner",
        quote: "The CSV is the same columns I see on the screen. There is no picture file hiding in the download.",
        sortOrder: 2,
      },
      {
        name: "Ruth Keller",
        role: "Office staff on a family install",
        quote: "I can fix a mistyped length. I cannot change roles or delete a person’s account. That split is easy to explain.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Clay notebook",
        price: "$0",
        period: "for personal use",
        description: "One person’s lengths, notes, filename reminders, and a CSV of their own rows.",
        features: "Own wound notebooks\nMillimeter lengths\nClinic sentence on a longer latest length\nPersonal CSV",
        sortOrder: 1,
      },
      {
        name: "Shared desk",
        price: "$12",
        period: "per month",
        description: "A household desk can read and correct lengths. Role edits stay with the admin.",
        features: "Staff desk without role edits\nShared compare board\nNotices when a length grows\nFilename register",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Office ledger",
        price: "$36",
        period: "per month",
        description: "Jobs, audit, and the compareEnabled flag for a larger install.",
        features: "WOUND_COMPARE queue\nFull CSV export\nAudit trail\nJournal and plans",
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "First shin length",
        path: "left-shin-01.jpg",
        mime: "filename/note",
        note: "Filename only. The picture is not stored.",
      },
      {
        name: "Longer shin length",
        path: "left-shin-02.jpg",
        mime: "filename/note",
        note: "Paired with the 26 mm entry that is longer than 18 mm.",
      },
      {
        name: "Clay ruler margin",
        path: "ruler-margin.svg",
        mime: "filename/note",
        note: "Decorative filename for the public ruler. Not an uploaded drawing.",
      },
    ],
  });

  console.log(`Seeded Measure Note for ${admin.email}, ${staff.email}, and ${member.email}.`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
