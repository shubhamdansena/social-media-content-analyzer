export default function StatsPanel({ filename, sourceType, meta, stats }) {
  return (
    <div className="stats">
      <div className="stats__source">
        <span className={`stats__badge stats__badge--${sourceType}`}>
          {sourceType === "pdf" ? "PDF parsed" : "OCR extracted"}
        </span>
        <p className="stats__filename" title={filename}>
          {filename}
        </p>
        {sourceType === "pdf" && meta?.pageCount && (
          <p className="stats__meta">{meta.pageCount} page(s)</p>
        )}
        {sourceType === "image" && typeof meta?.ocrConfidence === "number" && (
          <p className="stats__meta">OCR confidence: {meta.ocrConfidence}%</p>
        )}
      </div>

      <dl className="stats__grid">
        <div>
          <dt>Words</dt>
          <dd>{stats.wordCount}</dd>
        </div>
        <div>
          <dt>Characters</dt>
          <dd>{stats.charCount}</dd>
        </div>
        <div>
          <dt>Sentences</dt>
          <dd>{stats.sentenceCount}</dd>
        </div>
        <div>
          <dt>Avg words/sentence</dt>
          <dd>{stats.avgWordsPerSentence}</dd>
        </div>
        <div>
          <dt>Hashtags</dt>
          <dd>{stats.hashtagCount}</dd>
        </div>
        <div>
          <dt>Mentions</dt>
          <dd>{stats.mentionCount}</dd>
        </div>
        <div>
          <dt>Links</dt>
          <dd>{stats.linkCount}</dd>
        </div>
        <div>
          <dt>Emoji</dt>
          <dd>{stats.emojiCount}</dd>
        </div>
      </dl>

      <div className="stats__readability">
        <dt>Readability</dt>
        <div className="stats__readability-row">
          <span className="stats__readability-score">
            {stats.readabilityScore ?? "—"}
          </span>
          <span className="stats__readability-label">{stats.readabilityLabel}</span>
        </div>
      </div>
    </div>
  );
}
