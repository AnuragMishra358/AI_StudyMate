import {
  Check,
  Clock3,
  FileText,
  LoaderCircle,
  MessageCircle,
  Plus,
  Sparkles,
  Upload,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

export default function NotesEditor({
  title,
  setTitle,
  notes,
  setNotes,
  busy,
  onUploadPdf,
  onSaveNote,
  onRunAI,
}) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <section className="panel editor-panel">
      <div className="panel-heading">
        <div className="heading-icon purple">
          <FileText size={18} />
        </div>
        <div>
          <h2>Your study notes</h2>
          <p>Paste notes or import a text-based PDF.</p>
        </div>
      </div>
      <label className="field-label" htmlFor="note-title">
        NOTE TITLE
      </label>
      <input
        id="note-title"
        className="title-input"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={120}
        placeholder="e.g. Operating Systems — Deadlocks"
      />
      <div className="pdf-import">
        <label className="button secondary pdf-button">
          <Upload size={15} /> Upload PDF
          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={onUploadPdf}
            disabled={!!busy}
            hidden
          />
        </label>
        <span>PDF · max 8 MB</span>
        {busy === "pdf" && (
          <span className="pdf-loading">
            <LoaderCircle className="spin" size={14} /> Reading PDF…
          </span>
        )}
      </div>
      <label className="field-label notes-label" htmlFor="notes">
        NOTE CONTENT <span>{notes.length.toLocaleString()} / 20,000</span>
      </label>
      <textarea
        id="notes"
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
        maxLength={20000}
        placeholder="Paste your study notes here...&#10;&#10;Example: A process is a program in execution. An operating system manages hardware and software resources..."
      />
      <div className="editor-footer">
        <span>
          <Clock3 size={14} /> Saved notes stay in your workspace
        </span>
        <button
          className="button secondary"
          onClick={onSaveNote}
          disabled={busy || notes.trim().length < 10 || !title.trim()}
        >
          {busy === "save" ? (
            <>
              <LoaderCircle className="spin" size={16} /> Saving...
            </>
          ) : (
            <>
              <Plus size={16} /> Save notes
            </>
          )}
        </button>
      </div>
      <div className="divider-line"></div>
      <div className="action-title">WHAT WOULD YOU LIKE TO DO?</div>
      <div className="action-grid">
        <button
          className={`action-card ${location.pathname === "/summary" ? "chosen" : ""}`}
          onClick={() => onRunAI("summarize")}
          disabled={!!busy || notes.trim().length < 10}
        >
          <div className="action-icon purple">
            <Sparkles size={18} />
          </div>
          <b>Summarize</b>
          <span>Key ideas, made simple</span>
          {busy === "summarize" ? (
            <LoaderCircle className="spin" size={17} />
          ) : (
            <span className="arrow">↗</span>
          )}
        </button>
        <button
          className={`action-card ${location.pathname === "/quiz" ? "chosen" : ""}`}
          onClick={() => onRunAI("quiz")}
          disabled={!!busy || notes.trim().length < 10}
        >
          <div className="action-icon orange">
            <Check size={18} />
          </div>
          <b>Generate quiz</b>
          <span>Test what you know</span>
          {busy === "quiz" ? (
            <LoaderCircle className="spin" size={17} />
          ) : (
            <span className="arrow">↗</span>
          )}
        </button>
        <button
          className={`action-card ${location.pathname === "/tutor" ? "chosen" : ""}`}
          onClick={() => navigate("/tutor")}
          disabled={!!busy}
        >
          <div className="action-icon blue">
            <MessageCircle size={18} />
          </div>
          <b>Ask AI tutor</b>
          <span>Understand a concept</span>
          <span className="arrow">↗</span>
        </button>
      </div>
    </section>
  );
}
