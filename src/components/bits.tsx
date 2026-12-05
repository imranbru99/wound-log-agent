import Link from "next/link";
import { CLINIC_SENTENCE, compareLabel, latestIsLonger } from "@/lib/compare";

export function Logo() {
  return (
    <Link href="/" className="brand-lock">
      <span className="mark" aria-hidden="true" />
      Measure Note
    </Link>
  );
}

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="intro">
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function Flash({ saved, error }: { saved?: string; error?: string }) {
  if (error === "confirm") return <p className="note-bad" role="alert">Tick the confirm box before removing a row.</p>;
  if (error === "self") return <p className="note-bad" role="alert">You cannot delete the account you are signed in with.</p>;
  if (error === "last-admin") return <p className="note-bad" role="alert">Keep at least one admin account.</p>;
  if (error === "description") return <p className="note-bad" role="alert">Write a longer role description.</p>;
  if (error === "email") return <p className="note-bad" role="alert">Enter a valid support email.</p>;
  if (error === "wound") return <p className="note-bad" role="alert">Choose a wound notebook, or a length that still exists.</p>;
  if (error === "fields") return <p className="note-bad" role="alert">Check the required fields. A photo entry is a filename only.</p>;
  if (saved === "queued") return <p className="note-ok" role="status">That compare job is already waiting.</p>;
  if (saved) {
    return (
      <p className="note-ok" role="status">
        Saved.
        {saved !== "1" ? ` ${saved}` : ""}
      </p>
    );
  }
  return null;
}

export function MarkPill({ mark }: { mark: string }) {
  return <span className={`pill pill-${mark}`}>{compareLabel(mark)}</span>;
}

export function ClinicCall({
  latestMm,
  previousMm,
}: {
  latestMm: number | null | undefined;
  previousMm: number | null | undefined;
}) {
  if (!latestIsLonger(latestMm, previousMm)) return null;
  return (
    <aside className="clinic-call" role="note">
      <p className="kicker">Length increased</p>
      <p>
        The latest length is <strong>{latestMm} mm</strong>, which is greater than the previous entry of{" "}
        <strong>{previousMm} mm</strong>. <strong>{CLINIC_SENTENCE}</strong>
      </p>
      <p className="muted">Measure Note stores the number and the note. It does not list treatment steps.</p>
    </aside>
  );
}

export function Ruler() {
  return (
    <div className="ruler" aria-hidden="true">
      {Array.from({ length: 20 }, (_, index) => (
        <span key={index} />
      ))}
    </div>
  );
}
