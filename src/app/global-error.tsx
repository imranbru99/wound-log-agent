"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#ffffff", color: "#2c211c", padding: "2rem" }}>
        <h1>Measure Note needs a moment</h1>
        <p>The page failed before it could render. This is not medical advice, and there are no treatment steps here.</p>
        {error.digest ? <p>Reference {error.digest}</p> : null}
        <button type="button" onClick={() => reset()}>
          Try again
        </button>
      </body>
    </html>
  );
}
