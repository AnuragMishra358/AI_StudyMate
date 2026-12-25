import {
  BookOpen,
  BrainCircuit,
  Check,
  FileText,
  LogOut,
  MessageCircle,
  Trash2,
} from "lucide-react";
import { NavLink } from "react-router-dom";

export default function Sidebar({
  user,
  saved,
  onUseSaved,
  onDeleteNote,
  onLogout,
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <BrainCircuit size={23} />
        </div>
        <div>
          <b>StudyMate</b>
          <span>AI LEARNING SPACE</span>
        </div>
      </div>
      <div className="nav-label">WORKSPACE</div>
      <NavLink
        to="/summary"
        title="Notes & Summary"
        className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
      >
        <FileText size={18} /> Notes &amp; Summary
      </NavLink>
      <NavLink
        to="/quiz"
        title="Practice quiz"
        className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
      >
        <Check size={18} /> Practice quiz
      </NavLink>
      <NavLink
        to="/tutor"
        title="AI tutor"
        className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
      >
        <MessageCircle size={18} /> AI tutor
      </NavLink>
      <div className="saved-head">
        <span className="nav-label">SAVED NOTES</span>
        <span className="count">{saved.length}</span>
      </div>
      <div className="saved-list">
        {saved.map((note) => (
          <div className="saved-row" key={note._id}>
            <button onClick={() => onUseSaved(note)} title={note.title}>
              <BookOpen size={15} />
              <span>{note.title}</span>
            </button>
            <button
              className="icon-button"
              onClick={() => onDeleteNote(note._id)}
              aria-label="Delete note"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {!saved.length && (
          <p className="empty-small">Your saved notes will appear here.</p>
        )}
      </div>
      <div className="sidebar-bottom">
        <div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div>
        <div className="user-label">
          <b>{user.name}</b>
          <span>{user.email}</span>
        </div>
        <button
          className="icon-button logout-button"
          onClick={onLogout}
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
