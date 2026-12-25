import { BrainCircuit, Sparkles } from "lucide-react";

export default function SummaryPage({ summary }) {
  return (
    <section className="panel output-panel">
      <div className="panel-heading output-heading">
        <div className="heading-icon green">
          <BrainCircuit size={19} />
        </div>
        <div>
          <h2>AI learning results</h2>
          <p>Your notes, reimagined</p>
        </div>
      </div>
      <div className="result-content">
        {summary ? (
          <div className="markdown-output">{summary}</div>
        ) : (
          <div className="empty-state">
            <div className="empty-illustration">
              <Sparkles size={28} />
            </div>
            <h3>Your summary will appear here</h3>
            <p>
              Paste notes on the left and select <b>Summarize</b> to get a clear
              explanation and key takeaways.
            </p>
            <div className="hint">
              <Sparkles size={15} /> AI-generated · Student-friendly
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
