"use client";

import { useActionState } from "react";
import { updateProfile, changePassword } from "@/server/account-actions";
import { savePost, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { sendMessage } from "@/server/contact-actions";
import { saveMeasure } from "@/server/measure-actions";
import { saveWound } from "@/server/wound-actions";
import { toDateInput, toDateTimeLocal } from "@/lib/format";
import { SITES, STATUSES } from "@/lib/sites";
import type { FormState } from "@/lib/types";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Opening…" : "Open a notebook"}
      </button>
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Subject
        <input name="subject" required />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={10} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

export function WoundForm({
  wound,
  owners,
  canAssign,
  office,
}: {
  wound?: {
    id: string;
    label: string;
    site: string;
    openedOn: Date;
    status: string;
    note: string;
    photoFilename: string;
    userId: string;
  };
  owners: { id: string; name: string; email: string }[];
  canAssign: boolean;
  office?: boolean;
}) {
  const [state, action, pending] = useActionState(saveWound, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {wound ? <input type="hidden" name="id" value={wound.id} /> : null}
      {office ? <input type="hidden" name="office" value="1" /> : null}
      {canAssign ? (
        <label>
          Person
          <select name="ownerId" defaultValue={wound?.userId ?? owners[0]?.id}>
            {owners.map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name} ({owner.email})
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label>
        Notebook label
        <input name="label" required minLength={2} maxLength={80} defaultValue={wound?.label ?? ""} />
      </label>
      <label>
        Site word
        <select name="site" defaultValue={wound?.site ?? "leg"}>
          {SITES.map((site) => (
            <option key={site.key} value={site.key}>
              {site.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Date logging started
        <input name="openedOn" type="date" required defaultValue={toDateInput(wound?.openedOn ?? new Date())} />
      </label>
      <label>
        Logging status
        <select name="status" defaultValue={wound?.status ?? "tracking"}>
          {STATUSES.map((status) => (
            <option key={status.key} value={status.key}>
              {status.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Photo filename
        <input
          name="photoFilename"
          placeholder="left-shin-cover.jpg"
          defaultValue={wound?.photoFilename ?? ""}
          maxLength={120}
        />
      </label>
      <p className="muted">A filename is a note. Measure Note does not upload a picture and does not read one.</p>
      <label>
        Note
        <textarea name="note" maxLength={800} defaultValue={wound?.note ?? ""} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save notebook"}
      </button>
    </form>
  );
}

export function MeasureForm({
  measure,
  wounds,
  office,
}: {
  measure?: {
    id: string;
    woundId: string;
    mm: number;
    note: string;
    recordedOn: Date;
    photoFilename: string;
  };
  wounds: { id: string; label: string; userName?: string }[];
  office?: boolean;
}) {
  const [state, action, pending] = useActionState(saveMeasure, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {measure ? <input type="hidden" name="id" value={measure.id} /> : null}
      {office ? <input type="hidden" name="office" value="1" /> : null}
      <label>
        Wound notebook
        <select name="woundId" defaultValue={measure?.woundId ?? wounds[0]?.id} required>
          {wounds.map((wound) => (
            <option key={wound.id} value={wound.id}>
              {wound.label}
              {wound.userName ? ` · ${wound.userName}` : ""}
            </option>
          ))}
        </select>
      </label>
      <label>
        Length in millimeters
        <input name="mm" inputMode="numeric" required min={1} max={500} defaultValue={measure?.mm ?? ""} />
      </label>
      <label>
        Recorded on
        <input name="recordedOn" type="datetime-local" required defaultValue={toDateTimeLocal(measure?.recordedOn ?? new Date())} />
      </label>
      <label>
        Photo filename
        <input name="photoFilename" placeholder="left-shin-02.jpg" defaultValue={measure?.photoFilename ?? ""} maxLength={120} />
      </label>
      <p className="muted">Type the filename you would give the picture. The file stays on your own device.</p>
      <label>
        Note
        <textarea name="note" maxLength={500} defaultValue={measure?.note ?? ""} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save length"}
      </button>
    </form>
  );
}

export function ProfileForm({
  name,
  phone,
  address,
  notifyOnLarger,
}: {
  name: string;
  phone: string;
  address: string;
  notifyOnLarger: boolean;
}) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required minLength={2} defaultValue={name} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} />
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnLarger" defaultChecked={notifyOnLarger} />
        Notify me when a length is longer than the previous entry
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>
        New password
        <input name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Updating…" : "Change password"}
      </button>
    </form>
  );
}

export function UserForm({
  person,
  roles,
  canEditRoles,
  lockedRoleId,
}: {
  person?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    roleId: string;
    active: boolean;
    notifyOnLarger: boolean;
  };
  roles: { id: string; name: string }[];
  canEditRoles: boolean;
  lockedRoleId?: string;
}) {
  const [state, action, pending] = useActionState(saveUser, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {person ? <input type="hidden" name="id" value={person.id} /> : null}
      <label>
        Name
        <input name="name" required minLength={2} defaultValue={person?.name ?? ""} />
      </label>
      <label>
        Email
        <input name="email" type="email" required defaultValue={person?.email ?? ""} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={person?.phone ?? ""} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={person?.address ?? ""} />
      </label>
      {canEditRoles ? (
        <label>
          Role
          <select name="roleId" defaultValue={person?.roleId ?? roles[0]?.id}>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <>
          <input type="hidden" name="roleId" value={person?.roleId ?? lockedRoleId ?? ""} />
          <p className="muted">Role changes stay with an admin. Staff cannot edit roles.</p>
        </>
      )}
      <label className="check">
        <input type="checkbox" name="active" defaultChecked={person?.active ?? true} />
        Account is active
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnLarger" defaultChecked={person?.notifyOnLarger ?? true} />
        Notify when a length is longer than the previous entry
      </label>
      <label>
        {person ? "Replacement password (optional)" : "Password"}
        <input name="password" type="password" minLength={person ? undefined : 8} autoComplete="new-password" />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save account"}
      </button>
    </form>
  );
}

export function PostForm({
  post,
}: {
  post?: { id: string; title: string; slug: string; excerpt: string; content: string; authorName: string; published: boolean };
}) {
  const [state, action, pending] = useActionState(savePost, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <label>
        Title
        <input name="title" required defaultValue={post?.title ?? ""} />
      </label>
      <label>
        Slug
        <input name="slug" defaultValue={post?.slug ?? ""} placeholder="left blank to build from the title" />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" required defaultValue={post?.excerpt ?? ""} />
      </label>
      <label>
        Body
        <textarea name="content" required defaultValue={post?.content ?? ""} />
      </label>
      <label>
        Author name
        <input name="authorName" defaultValue={post?.authorName ?? ""} />
      </label>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={post?.published ?? false} />
        Published
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save post"}
      </button>
    </form>
  );
}
