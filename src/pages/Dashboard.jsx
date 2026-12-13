import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, CalendarDays, Clock3, Flame, Sparkles, Target, WandSparkles } from "lucide-react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";

const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({ subjects: [], exams: [], plans: [], availability: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/subjects"), api.get("/exams"), api.get("/plans"), api.get("/availability")])
      .then(([s, e, p, a]) => setData({ subjects: s.data, exams: e.data, plans: p.data, availability: a.data }))
      .finally(() => setLoading(false));
  }, []);

  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const todayHours = data.availability?.schedule?.find((d) => d.day === today)?.hours ?? 0;
  const upcoming = data.exams.filter((e) => new Date(e.examDate) >= new Date()).slice(0, 4);
  const latest = data.plans[0];
  const daysToFirst = upcoming[0] ? Math.ceil((new Date(upcoming[0].examDate) - new Date()) / 86400000) : null;

  if (loading) return <div className="skeleton-grid"><div className="skeleton tall" /><div className="skeleton tall" /><div className="skeleton tall" /></div>;

  return (
    <>
      <PageHeader
        eyebrow={`${today} · ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long" })}`}
        title={<>Good evening, <em>{user?.name?.split(" ")[0]}</em>.</>}
        subtitle="Here is the shape of your semester. Small, consistent sessions win."
        action={<Link to="/generate" className="btn btn-primary"><WandSparkles size={17} /> Generate plan</Link>}
      />

      <div className="stats-grid">
        <StatCard icon={BookOpen} label="Subjects" value={data.subjects.length} hint="Across this semester" tone="indigo" />
        <StatCard icon={CalendarDays} label="Upcoming exams" value={upcoming.length} hint={daysToFirst !== null ? `First in ${daysToFirst} day${daysToFirst === 1 ? "" : "s"}` : "No exams added"} tone="rose" />
        <StatCard icon={Clock3} label="Study hours today" value={`${todayHours}h`} hint="Based on your availability" tone="amber" />
        <StatCard icon={Sparkles} label="Saved plans" value={data.plans.length} hint={latest ? `Latest: ${latest.title.slice(0, 28)}` : "Generate your first"} tone="emerald" />
      </div>

      <div className="dashboard-grid">
        <section className="card span-2">
          <div className="card-head"><div><div className="eyebrow">Next up</div><h2>Exam runway</h2></div><Link to="/exams" className="text-link">Manage exams <ArrowUpRight size={14} /></Link></div>
          {upcoming.length === 0 ? (
            <div className="mini-empty"><CalendarDays size={22} /><div><strong>No exam dates yet</strong><span>Add exams so the planner can prioritize correctly.</span></div><Link to="/exams" className="btn btn-ghost btn-sm">Add exam</Link></div>
          ) : (
            <div className="exam-list">
              {upcoming.map((exam) => {
                const days = Math.ceil((new Date(exam.examDate) - new Date()) / 86400000);
                return (
                  <div className="exam-row" key={exam._id}>
                    <div className="subject-dot" style={{ background: exam.subject?.color || "#6366f1" }} />
                    <div className="exam-main"><strong>{exam.subject?.name}</strong><span>{exam.title} · {exam.examType}</span></div>
                    <div className="exam-date">{fmt(exam.examDate)}</div>
                    <div className={`pill ${days <= 7 ? "danger" : days <= 14 ? "warn" : ""}`}>{days <= 0 ? "Today" : `${days}d left`}</div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card focus-card">
          <div className="card-head"><div><div className="eyebrow">Today</div><h2>Focus cue</h2></div><Flame size={19} className="flame" /></div>
          {latest ? (
            <>
              <p className="focus-title">{latest.title}</p>
              <p className="muted small">Your latest plan is ready. Open it and start with the first 50-minute block.</p>
              <Link to={`/plans/${latest._id}`} className="btn btn-soft full">Open latest plan <ArrowUpRight size={15} /></Link>
            </>
          ) : (
            <>
              <p className="focus-title">Build your first system.</p>
              <p className="muted small">Add subjects, exams and free hours. Then let Gemini turn them into a daily rhythm.</p>
              <Link to="/generate" className="btn btn-primary full"><WandSparkles size={15} /> Create my plan</Link>
            </>
          )}
          <div className="focus-foot"><Target size={15} /><span>{data.subjects.filter((s) => s.difficulty === "Hard").length} hard subjects tracked</span></div>
        </section>

        <section className="card span-2">
          <div className="card-head"><div><div className="eyebrow">Your library</div><h2>Recent plans</h2></div><Link to="/plans" className="text-link">View all <ArrowUpRight size={14} /></Link></div>
          {data.plans.length === 0 ? (
            <div className="mini-empty"><Sparkles size={22} /><div><strong>No plans yet</strong><span>Your personalized schedule will appear here.</span></div></div>
          ) : (
            <div className="plan-strip">
              {data.plans.slice(0, 3).map((plan) => (
                <Link to={`/plans/${plan._id}`} className="plan-mini" key={plan._id}>
                  <span className={`source-dot ${plan.source}`} />
                  <strong>{plan.title}</strong>
                  <small>{fmt(plan.startDate)} – {fmt(plan.endDate)}</small>
                  <span className="pill">{plan.source === "gemini" ? "Gemini" : "Smart"}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-head"><div><div className="eyebrow">Snapshot</div><h2>Subject mix</h2></div></div>
          <div className="subject-bars">
            {data.subjects.length === 0 ? <p className="muted small">Add subjects to see your mix.</p> : data.subjects.slice(0, 5).map((s) => (
              <div className="bar-row" key={s._id}>
                <span><i style={{ background: s.color }} />{s.name}</span>
                <div className="bar"><b style={{ width: s.difficulty === "Hard" ? "88%" : s.difficulty === "Medium" ? "62%" : "38%", background: s.color }} /></div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
