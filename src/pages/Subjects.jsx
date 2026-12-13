import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BookOpen, Pencil, Plus, Trash2, X } from "lucide-react";
import api, { getError } from "../api/axios.js";
import PageHeader from "../components/PageHeader.jsx";
import EmptyState from "../components/EmptyState.jsx";

const empty = { name: "", difficulty: "Medium", color: "#6366f1", targetGrade: "", notes: "" };
const colors = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#06b6d4", "#a855f7", "#ec4899", "#84cc16"];

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => api.get("/subjects").then(({ data }) => setSubjects(data));
  useEffect(() => { load(); }, []);

  const openForm = (subject) => {
    setEditing(subject?._id || null);
    setForm(subject ? { ...subject } : empty);
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) await api.put(`/subjects/${editing}`, form);
      else await api.post("/subjects", form);
      toast.success(editing ? "Subject updated" : "Subject added");
      setOpen(false); load();
    } catch (err) { toast.error(getError(err)); }
    finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!confirm("Delete this subject? Related exams may remain.")) return;
    try { await api.delete(`/subjects/${id}`); toast.success("Subject deleted"); load(); }
    catch (err) { toast.error(getError(err)); }
  };

  return (
    <>
      <PageHeader eyebrow="Your syllabus" title="Subjects" subtitle="Track what you are studying, how hard it feels, and what you are aiming for." action={<button className="btn btn-primary" onClick={() => openForm()}><Plus size={17} /> Add subject</button>} />
      {subjects.length === 0 ? (
        <EmptyState icon={BookOpen} title="No subjects yet" text="Add your first subject to unlock personalized plans." action={<button className="btn btn-primary" onClick={() => openForm()}><Plus size={16} /> Add subject</button>} />
      ) : (
        <div className="subject-grid">
          {subjects.map((s) => (
            <div className="subject-card" key={s._id} style={{ "--accent": s.color }}>
              <div className="subject-top"><div className="subject-avatar">{s.name.charAt(0)}</div><div className={`pill ${s.difficulty === "Hard" ? "danger" : s.difficulty === "Medium" ? "warn" : "success"}`}>{s.difficulty}</div></div>
              <h3>{s.name}</h3>
              <p className="muted small">{s.notes || "No notes added yet."}</p>
              <div className="subject-meta"><span>Target: {s.targetGrade || "—"}</span></div>
              <div className="row-actions"><button className="icon-btn" onClick={() => openForm(s)} aria-label="Edit"><Pencil size={15} /></button><button className="icon-btn danger" onClick={() => remove(s._id)} aria-label="Delete"><Trash2 size={15} /></button></div>
            </div>
          ))}
        </div>
      )}
      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head"><div><div className="eyebrow">{editing ? "Edit" : "New"}</div><h2>{editing ? "Update subject" : "Add a subject"}</h2></div><button className="icon-btn" onClick={() => setOpen(false)}><X size={18} /></button></div>
            <form onSubmit={submit} className="stack">
              <label className="field"><span>Subject name</span><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Advanced Java" /></label>
              <div className="form-grid">
                <label className="field"><span>Difficulty</span><select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
                <label className="field"><span>Target grade</span><input value={form.targetGrade} onChange={(e) => setForm({ ...form, targetGrade: e.target.value })} placeholder="A / 9 CGPA" /></label>
              </div>
              <label className="field"><span>Color</span><div className="color-row">{colors.map((c) => <button type="button" key={c} className={`color-dot ${form.color === c ? "selected" : ""}`} style={{ background: c }} onClick={() => setForm({ ...form, color: c })} aria-label={c} />)}</div></label>
              <label className="field"><span>Notes</span><textarea rows="3" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Chapters, weak topics, resources…" /></label>
              <button className="btn btn-primary full" disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : "Add subject"}</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
