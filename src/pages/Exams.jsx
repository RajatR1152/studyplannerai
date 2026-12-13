import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CalendarDays, Plus, Trash2, X } from "lucide-react";
import api, { getError } from "../api/axios.js";
import PageHeader from "../components/PageHeader.jsx";
import EmptyState from "../components/EmptyState.jsx";

const empty = { subject: "", title: "", examDate: "", examType: "Final", syllabus: "" };

export default function Exams() {
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState(empty);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => Promise.all([api.get("/exams"), api.get("/subjects")]).then(([e, s]) => { setExams(e.data); setSubjects(s.data); });
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await api.post("/exams", form); toast.success("Exam added"); setForm(empty); setOpen(false); load(); }
    catch (err) { toast.error(getError(err)); }
    finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!confirm("Delete this exam?")) return;
    try { await api.delete(`/exams/${id}`); toast.success("Exam deleted"); load(); }
    catch (err) { toast.error(getError(err)); }
  };

  const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

  return (
    <>
      <PageHeader eyebrow="Deadlines" title="Exam dates" subtitle="The planner uses these dates to move urgent subjects to the front." action={<button className="btn btn-primary" onClick={() => setOpen(true)} disabled={!subjects.length}><Plus size={17} /> Add exam</button>} />
      {subjects.length === 0 ? (
        <EmptyState icon={CalendarDays} title="Add a subject first" text="Every exam belongs to a subject. Create one before adding dates." />
      ) : exams.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No exams scheduled" text="Add your exam dates so your study plan can prioritize them." action={<button className="btn btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> Add exam</button>} />
      ) : (
        <div className="exam-table card">
          <div className="table-head"><span>Subject</span><span>Exam</span><span>Date</span><span>Countdown</span><span /></div>
          {exams.map((exam) => {
            const days = Math.ceil((new Date(exam.examDate) - new Date()) / 86400000);
            return (
              <div className="table-row" key={exam._id}>
                <div className="table-subject"><i style={{ background: exam.subject?.color || "#6366f1" }} />{exam.subject?.name || "—"}</div>
                <div><strong>{exam.title}</strong><small>{exam.examType}</small></div>
                <div>{fmtDate(exam.examDate)}</div>
                <div><span className={`pill ${days <= 7 ? "danger" : days <= 14 ? "warn" : ""}`}>{days < 0 ? "Completed" : days === 0 ? "Today" : `${days} days`}</span></div>
                <button className="icon-btn danger" onClick={() => remove(exam._id)}><Trash2 size={15} /></button>
              </div>
            );
          })}
        </div>
      )}
      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head"><div><div className="eyebrow">New deadline</div><h2>Add an exam</h2></div><button className="icon-btn" onClick={() => setOpen(false)}><X size={18} /></button></div>
            <form onSubmit={submit} className="stack">
              <label className="field"><span>Subject</span><select required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}><option value="">Choose a subject</option>{subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</select></label>
              <label className="field"><span>Exam title</span><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="End Semester Examination" /></label>
              <div className="form-grid">
                <label className="field"><span>Date</span><input type="date" required value={form.examDate} onChange={(e) => setForm({ ...form, examDate: e.target.value })} /></label>
                <label className="field"><span>Type</span><select value={form.examType} onChange={(e) => setForm({ ...form, examType: e.target.value })}><option>Unit Test</option><option>Midterm</option><option>Final</option><option>Practical</option><option>Other</option></select></label>
              </div>
              <label className="field"><span>Syllabus / notes</span><textarea rows="3" value={form.syllabus} onChange={(e) => setForm({ ...form, syllabus: e.target.value })} placeholder="Units 1–3, important topics…" /></label>
              <button className="btn btn-primary full" disabled={saving}>{saving ? "Adding…" : "Add exam"}</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
