export default function LoadingState({ fileName }) {
  return (
    <section className="loading" role="status" aria-live="polite">
      <div className="loading__pen" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="48" height="48">
          <path
            d="M12 52 L44 20 L52 28 L20 60 L10 62 Z"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M40 24 L48 32" stroke="var(--accent)" strokeWidth="2.5" />
        </svg>
      </div>
      <p className="loading__title">Reading {fileName || "your file"}…</p>
      <p className="loading__subtitle">
        Extracting text and checking it against engagement patterns.
      </p>
      <div className="loading__bar">
        <div className="loading__bar-fill" />
      </div>
    </section>
  );
}
