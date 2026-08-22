import StatsPanel from "./StatsPanel.jsx";
import AnnotatedText from "./AnnotatedText.jsx";
import SuggestionMargin from "./SuggestionMargin.jsx";

export default function Workspace({ result }) {
  const { filename, sourceType, text, meta, analysis, llmSuggestions } = result;

  return (
    <section className="workspace">
      <aside className="workspace__sidebar">
        <StatsPanel
          filename={filename}
          sourceType={sourceType}
          meta={meta}
          stats={analysis.stats}
        />
      </aside>

      <div className="workspace__desk">
        <AnnotatedText text={text} tokens={analysis.tokens} />
      </div>

      <aside className="workspace__margin">
        <SuggestionMargin
          suggestions={analysis.suggestions}
          llmSuggestions={llmSuggestions}
        />
      </aside>
    </section>
  );
}
