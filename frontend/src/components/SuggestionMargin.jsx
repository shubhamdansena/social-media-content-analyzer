const SEVERITY_LABEL = {
  good: "Working well",
  improve: "Worth adding",
  warn: "Flagged",
};

export default function SuggestionMargin({ suggestions, llmSuggestions }) {
  const grouped = ["warn", "improve", "good"].map((sev) => ({
    sev,
    items: suggestions.filter((s) => s.severity === sev),
  }));

  return (
    <div className="margin">
      <h2 className="margin__title">Editor's notes</h2>

      {grouped.map(
        ({ sev, items }) =>
          items.length > 0 && (
            <div key={sev} className="margin__group">
              <h3 className={`margin__group-title margin__group-title--${sev}`}>
                {SEVERITY_LABEL[sev]}
              </h3>
              <ul className="margin__list">
                {items.map((s, i) => (
                  <li key={i} className={`margin__note margin__note--${sev}`}>
                    {s.message}
                  </li>
                ))}
              </ul>
            </div>
          )
      )}

      {llmSuggestions && (
        <div className="margin__group margin__group--llm">
          <h3 className="margin__group-title margin__group-title--llm">
            AI-assisted pass
          </h3>
          {llmSuggestions.improvedHook && (
            <p className="margin__hook">
              <span className="margin__hook-label">Try this hook:</span> "
              {llmSuggestions.improvedHook}"
            </p>
          )}
          <ul className="margin__list">
            {(llmSuggestions.suggestions || []).map((s, i) => (
              <li key={i} className="margin__note margin__note--llm">
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
