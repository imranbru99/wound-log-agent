export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  notifyOnLarger: boolean;
  role: AppRole;
  permissions: string[];
};

export type FormState = { error: string };
