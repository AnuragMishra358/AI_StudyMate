import { useEffect, useRef, useState } from "react";
import {
  BrainCircuit,
  GraduationCap,
  LoaderCircle,
  Sparkles,
} from "lucide-react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import AuthScreen from "./components/AuthScreen.jsx";
import NotesEditor from "./components/NotesEditor.jsx";
import Sidebar from "./components/Sidebar.jsx";
import client from "./api/client.js";
import QuizPage from "./pages/QuizPage.jsx";
import SummaryPage from "./pages/SummaryPage.jsx";
import TutorPage from "./pages/TutorPage.jsx";

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [notes, setNotes] = useState("");
  const [title, setTitle] = useState("My study notes");
  const [summary, setSummary] = useState("");
  const [quiz, setQuiz] = useState([]);
  const [answers, setAnswers] = useState({});
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [saved, setSaved] = useState([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const editorColumnRef = useRef(null);
  const [editorHeight, setEditorHeight] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const editorColumn = editorColumnRef.current;
    if (!editorColumn) return undefined;

    const updateHeight = () => {
      setEditorHeight(editorColumn.getBoundingClientRect().height);
    };
    const observer = new ResizeObserver(updateHeight);
    observer.observe(editorColumn);
    updateHeight();

    return () => observer.disconnect();
  }, [user]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  async function loadNotes() {
    try {
      const { data } = await client.get("/notes");
      setSaved(data.notes || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load your saved notes.",
      );
    }
  }

  useEffect(() => {
    const token = localStorage.getItem("studymate_token");
    if (!token) {
      setAuthChecked(true);
      return;
    }
    client
      .get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => localStorage.removeItem("studymate_token"))
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (user) loadNotes();
  }, [user]);

  async function uploadPdf(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    setBusy("pdf");
    try {
      const form = new FormData();
      form.append("pdf", file);
      const { data } = await client.post("/pdf/extract", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setTitle(
        data.fileName.replace(/\.pdf$/i, "").slice(0, 120) || "PDF study notes",
      );
      setNotes(data.content);
      setSummary("");
      setQuiz([]);
      setAnswers({});
      setAnswer("");
      navigate("/summary");
      if (data.truncated)
        setError(
          "PDF text was longer than 20,000 characters, so only the first 20,000 were loaded.",
        );
    } catch (err) {
      setError(err.response?.data?.message || "Could not read this PDF.");
    } finally {
      setBusy("");
    }
  }

  function logout() {
    localStorage.removeItem("studymate_token");
    setUser(null);
    setSaved([]);
    setNotes("");
    setTitle("My study notes");
    setSummary("");
    setQuiz([]);
    setAnswers({});
    setQuestion("");
    setAnswer("");
    setBusy("");
    setError("");
    navigate("/summary");
  }

  async function runAI(kind) {
    setBusy(kind);
    setError("");
    navigate(
      kind === "summarize"
        ? "/summary"
        : `/${kind === "chat" ? "tutor" : kind}`,
    );
    if (kind === "summarize") setSummary("");
    if (kind === "quiz") {
      setQuiz([]);
      setAnswers({});
    }
    if (kind === "chat") setAnswer("");
    try {
      const { data } = await client.post(
        `/ai/${kind}`,
        kind === "chat"
          ? { text: notes, question }
          : kind === "quiz"
            ? { text: notes, count: 5 }
            : { text: notes },
      );
      if (kind === "summarize") setSummary(data.summary);
      if (kind === "quiz") {
        setQuiz(data.questions || []);
        setAnswers({});
      }
      if (kind === "chat") setAnswer(data.answer);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not reach the server. Check that the backend is running.",
      );
    } finally {
      setBusy("");
    }
  }

  async function saveNote() {
    setError("");
    setBusy("save");
    try {
      await client.post("/notes", { title, content: notes });
      await loadNotes();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not save note. Check MongoDB configuration.",
      );
    } finally {
      setBusy("");
    }
  }

  async function deleteNote(id) {
    setError("");
    try {
      await client.delete(`/notes/${id}`);
      await loadNotes();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete note.");
    }
  }

  function useSaved(note) {
    setTitle(note.title);
    setNotes(note.content);
    setSummary("");
    setQuiz([]);
    setAnswers({});
    setAnswer("");
    setError("");
    navigate("/summary");
  }

  function updateNotes(value) {
    setNotes(value);
    setSummary("");
    setQuiz([]);
    setAnswers({});
    setAnswer("");
  }

  if (!authChecked)
    return (
      <div className="auth-page">
        <LoaderCircle className="spin" size={28} />
      </div>
    );
  if (!user) return <AuthScreen onAuthenticated={setUser} />;

  const activeTitle =
    location.pathname === "/quiz"
      ? "Practice quiz"
      : location.pathname === "/tutor"
        ? "AI tutor"
        : "Notes & Summary";

  return (
    <div className="app-shell">
      <Sidebar
        user={user}
        saved={saved}
        onUseSaved={useSaved}
        onDeleteNote={deleteNote}
        onLogout={logout}
      />
      <main className="main">
        <header className="topbar">
          <div className="crumb">
            Workspace <span>/</span> <b>{activeTitle}</b>
          </div>
          <div className="top-pill">
            <span className="status-dot"></span> AI assistant ready
          </div>
        </header>
        <section className="welcome">
          <div>
            <div className="eyebrow">
              <Sparkles size={14} /> YOUR PERSONAL AI STUDY PARTNER
            </div>
            <h1>
              Study smarter, <em>not harder.</em>
            </h1>
            <p>
              Turn your notes into clear ideas, practice questions, and
              confident learning.
            </p>
          </div>
          <div className="welcome-art">
            <div className="art-circle">
              <GraduationCap size={42} />
            </div>
            <span className="float-card">✦ &nbsp; Learn something new</span>
          </div>
        </section>
        {error && <div className="error-box">{error}</div>}
        <div className="workspace-grid">
          <div className="editor-column" ref={editorColumnRef}>
            <NotesEditor
              title={title}
              setTitle={setTitle}
              notes={notes}
              setNotes={updateNotes}
              busy={busy}
              onUploadPdf={uploadPdf}
              onSaveNote={saveNote}
              onRunAI={runAI}
            />
          </div>
          <div
            className="results-column"
            style={{ height: editorHeight ? `${editorHeight}px` : undefined }}
          >
            <Routes>
              <Route
                path="/summary"
                element={<SummaryPage summary={summary} />}
              />

              <Route
                path="/quiz"
                element={
                  <QuizPage
                    quiz={quiz}
                    answers={answers}
                    setAnswers={setAnswers}
                    busy={busy}
                    notes={notes}
                    onGenerate={() => runAI("quiz")}
                  />
                }
              />

              <Route
                path="/tutor"
                element={
                  <TutorPage
                    question={question}
                    setQuestion={setQuestion}
                    answer={answer}
                    busy={busy}
                    notes={notes}
                    onAsk={() => runAI("chat")}
                  />
                }
              />

              <Route path="*" element={<Navigate replace to="/summary" />} />
            </Routes>
          </div>
        </div>
        {busy && busy !== "pdf" && (
          <div className="loading-line">
            <LoaderCircle className="spin" size={16} />
            {busy === "save" ? "Saving notes…" : "Generating with AI…"}
          </div>
        )}
        <footer className="footer">
          <span>AI StudyMate · Powered by Groq</span>
          <span>
            Made for curious minds <span className="heart">♥</span>
          </span>
          <span>Always verify important facts from your course material.</span>
        </footer>
      </main>
    </div>
  );
}
