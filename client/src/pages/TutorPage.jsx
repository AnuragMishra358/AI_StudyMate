import { BrainCircuit, LoaderCircle, Sparkles } from "lucide-react";

export default function TutorPage({
  question,
  setQuestion,
  answer,
  busy,
  notes,
  onAsk,
}) {
  return (
    <section className="panel output-panel">
      <div className="panel-heading output-heading">
        <div className="heading-icon green">
          <BrainCircuit size={19} />
        </div>
        <div>
          <h2>Ask your AI tutor</h2>
          <p>No question is too small</p>
        </div>
      </div>
      <div className="result-content chat-content">
        <div className="chat-intro">
          <div className="tutor-avatar">
            <BrainCircuit size={23} />
          </div>
          <div>
            <b>StudyMate Tutor</b>
            <p>I'll explain concepts using your notes as context.</p>
          </div>
        </div>
        <label className="field-label" htmlFor="question">
          YOUR QUESTION
        </label>
        <textarea
          id="question"
          className="question-input"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Explain this topic in simple words..."
          maxLength={2000}
        />
        <button
          className="button primary full"
          onClick={onAsk}
          disabled={!!busy || notes.trim().length < 10 || !question.trim()}
        >
          {busy === "chat" ? (
            <>
              <LoaderCircle className="spin" size={16} /> Thinking...
            </>
          ) : (
            <>
              <Sparkles size={16} /> Ask StudyMate
            </>
          )}
        </button>
        {answer ? (
          <div className="answer-box">
            <b>
              <BrainCircuit size={16} /> Explanation
            </b>
            <p>{answer}</p>
          </div>
        ) : (
          <p className="chat-hint">
            Tip: add your notes first so the tutor can give a more relevant
            answer.
          </p>
        )}
      </div>
    </section>
  );
}
