import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { CalendarRange, Check, Sparkles, WandSparkles } from "lucide-react";
import api, { getError } from "../api/axios.js";
import PageHeader from "../components/PageHeader.jsx";

const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };

export default function GeneratePlan() {
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState({ title: "", goal: "", startDate: iso(new Date()), endDate: addDays(14), weakSubjects: [], extraNotes: "" });
  const [generating, setGenerating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { api.get("/subjects").then(({ data }) => setSubjects(data)); }, []);
  const selected = useMemo(() => new Set(form.weakSubjects), [form.weakSubjects]);

  const toggleWeak = (name) => {
    setForm((prev) => ({ ...prev, weakSubjects: selected.has(name) ? prev.weakSubjects.filter((s) => s !== name) : [...prev.weakSubjects, name] }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.goal.trim()) return toast.error("Tell the planner what you want to achieve");
    setGenerating(true);
    try {
      const { data } = await api.post("/plans/generate", form);
      toast.success(data.source === "gemini" ? "Gemini created your plan!" : "Your smart plan is ready!");
      navigate(`/plans/${data._id}`);
    } catch (err) { toast.error(getError(err)); }
    finally { setGenerating(false); }
  };

  return (
    <>
      <PageHeader eyebrow="Generative AI" title="Generate a study plan" subtitle="Give the planner context. It will turn it into daily blocks, weekly focus and spaced revision." />
      {subjects.length === 0 ? (
        <div className="card empty-state"><div className="empty-icon"><Sparkles size={26} /></div><h3>Add subjects first</h3><p>The planner needs at least one subject to build a schedule.</p><a className="btn btn-primary" href="/subjects">Go to subjects</a></div>
      ) : (
        <form onSubmit={submit} className="generate-layout">
          <section className="card">
            <div className="card-head"><div><div className="eyebrow">Step 1</div><h2>What are you working toward?</h2></div></div>
            <div className="stack">
              <label className="field"><span>Plan title</span><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="End-semester comeback plan" /></label>
              <label className="field"><span>Your goal for this plan</span><textarea required rows="3" value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} placeholder="Finish DBMS revision, improve DSA problem solving, and score 8+ CGPA…" /></label>
              <div className="form-grid">
                <label className="field"><span>Start date</span><input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></label>
                <label className="field"><span>End date</span><input type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></label>
              </div>
            </div>

            <div className="divider" />
            <div className="card-head"><div><div className="eyebrow">Step 2</div><h2>Which subjects feel weak?</h2></div><span className="pill">{form.weakSubjects.length} selected</span></div>
            <p className="muted small">Weak subjects get more repetitions and earlier priority. This is optional.</p>
            <div className="chip-grid">
              {subjects.map((s) => (
                <button type="button" key={s._id} className={`subject-chip ${selected.has(s.name) ? "selected" : ""}`} onClick={() => toggleWeak(s.name)}>
                  <i style={{ background: s.color }} />{s.name}{selected.has(s.name) && <Check size={14} />}
                </button>
              ))}
            </div>

            <div className="divider" />
            <label className="field"><span>Anything else the planner should know?</span><textarea rows="3" value={form.extraNotes} onChange={(e) => setForm({ ...form, extraNotes: e.target.value })} placeholder="I have a part-time internship on weekends, I prefer mornings, I struggle with long sessions…" /></label>
            <button className="btn btn-primary full btn-lg" disabled={generating}>
              <WandSparkles size={18} /> {generating ? "Building your personalized plan…" : "Generate my study plan"}
            </button>
            <p className="tiny muted center">Uses Gemini when configured, with a built-in smart planner as backup.</p>
          </section>

          <aside className="generate-aside">
            <div className="card preview-card">
              <div className="preview-glow" />
              <CalendarRange size={22} />
              <h3>Your plan will include</h3>
              <ul className="check-list">
                <li><Check size={15} /> Daily time-blocked schedule</li>
                <li><Check size={15} /> Weekly subject focus</li>
                <li><Check size={15} /> Spaced revision dates</li>
                <li><Check size={15} /> Priority order + reasons</li>
                <li><Check size={15} /> Practical study tips</li>
              </ul>
            </div>
            <div className="card insight-card">
              <Sparkles size={20} />
              <p><strong>Better input, better plan.</strong> Mention actual chapters, exam pressure, and the hours you can genuinely keep.</p>
            </div>
          </aside>
        </form>
      )}
    </>
  );
}
