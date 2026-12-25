import { BrainCircuit, Check, LoaderCircle } from "lucide-react";

export default function QuizPage({
  quiz,
  answers,
  setAnswers,
  busy,
  notes,
  onGenerate,
}) {
  return (
    <section className="panel output-panel">
      <div className="panel-heading output-heading">
        <div className="heading-icon green">
          <BrainCircuit size={19} />
        </div>
        <div>
          <h2>Practice quiz</h2>
          <p>Generated from your notes</p>
        </div>
      </div>
      <div className="result-content">
        {quiz.length ? (
          <>
            <div className="quiz-top">
              <b>{quiz.length} questions</b>
              <span>{Object.keys(answers).length} answered</span>
            </div>
            {quiz.map((question, index) => (
              <div className="question-card" key={index}>
                <b className="question-text">
                  {index + 1}. {question.question}
                </b>
                <div className="options">
                  {(question.options || []).map((option, optionIndex) => (
                    <button
                      key={optionIndex}
                      className={`option ${answers[index] === optionIndex ? "selected" : ""} ${answers[index] !== undefined && optionIndex === question.answerIndex ? "correct" : ""}`}
                      onClick={() =>
                        setAnswers((previous) => ({
                          ...previous,
                          [index]: optionIndex,
                        }))
                      }
                    >
                      <span>{String.fromCharCode(65 + optionIndex)}</span>
                      {option}
                    </button>
                  ))}
                </div>
                {answers[index] !== undefined && (
                  <p className="explanation">
                    {answers[index] === question.answerIndex
                      ? "Correct! "
                      : "Not quite. "}
                    {question.explanation}
                  </p>
                )}
              </div>
            ))}
            <div className="score">
              Score:{" "}
              {
                quiz.filter(
                  (question, index) =>
                    answers[index] === question.answerIndex,
                ).length
              }{" "}
              / {quiz.length}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-illustration orange-bg">
              <Check size={28} />
            </div>
            <h3>Ready to test yourself?</h3>
            <p>
              Generate a quiz from your notes. Choose an answer to see feedback
              and your score.
            </p>
            <button
              className="button primary"
              onClick={onGenerate}
              disabled={!!busy || notes.trim().length < 10}
            >
              {busy === "quiz" ? (
                <>
                  <LoaderCircle className="spin" size={16} /> Creating quiz...
                </>
              ) : (
                "Create my quiz"
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
