export const PERMISSIONS = [
  {
    key: "wounds.read.own",
    name: "Read own notebooks",
    description: "View wound notebooks that belong to the signed-in person.",
  },
  {
    key: "wounds.write.own",
    name: "Edit own notebooks",
    description: "Add, update, and remove the signed-in person's wound notebooks.",
  },
  {
    key: "wounds.read.all",
    name: "Read every notebook",
    description: "View wound notebooks for every person on this install.",
  },
  {
    key: "wounds.write.all",
    name: "Edit every notebook",
    description: "Add, update, and remove wound notebooks for any person.",
  },
  {
    key: "measures.read.own",
    name: "Read own lengths",
    description: "View millimeter lengths on the signed-in person's notebooks.",
  },
  {
    key: "measures.write.own",
    name: "Edit own lengths",
    description: "Add, update, and remove the signed-in person's millimeter lengths.",
  },
  {
    key: "measures.read.all",
    name: "Read every length",
    description: "View millimeter lengths for every person on this install.",
  },
  {
    key: "measures.write.all",
    name: "Edit every length",
    description: "Add, update, and remove millimeter lengths for any person.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names and contact details.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its notebooks. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the WOUND_COMPARE queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due WOUND_COMPARE jobs and enqueue a compare.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change notebook settings, including the compareEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing tiers, quotes, and the filename register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.measures",
    name: "Export every length",
    description: "Download a CSV of every person's millimeter lengths.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = [
  "wounds.read.own",
  "wounds.write.own",
  "measures.read.own",
  "measures.write.own",
];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
