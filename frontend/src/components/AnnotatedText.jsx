const TOKEN_PATTERN = /(#[\w]+|@[\w.]+|https?:\/\/\S+)/g;

function classify(token) {
  if (token.startsWith("#")) return "mark--hashtag";
  if (token.startsWith("@")) return "mark--mention";
  return "mark--link";
}

function renderParagraph(paragraph, pIndex) {
  // String.split with a capturing group returns the captured tokens at
  // odd indices and plain text at even indices — using that parity
  // avoids re-testing a stateful global regex (which would misfire).
  const parts = paragraph.split(TOKEN_PATTERN);
  return (
    <p key={pIndex} className="manuscript__paragraph">
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className={`mark ${classify(part)}`}>
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </p>
  );
}

export default function AnnotatedText({ text }) {
  const paragraphs = text.split(/\n{2,}/).filter(Boolean);

  return (
    <div className="manuscript">
      <div className="manuscript__legend">
        <span className="legend-item">
          <i className="mark mark--hashtag legend-swatch" /> hashtag
        </span>
        <span className="legend-item">
          <i className="mark mark--mention legend-swatch" /> mention
        </span>
        <span className="legend-item">
          <i className="mark mark--link legend-swatch" /> link
        </span>
      </div>
      <div className="manuscript__page">
        {paragraphs.map((p, i) => renderParagraph(p, i))}
      </div>
    </div>
  );
}
