import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BookOpenCheck, CalendarDays, Clock3, Lightbulb, RotateCcw, Sparkles, Target } from "lucide-react";
import api from "../api/axios.js";

const prettyDate = (d) => {
  const value = typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(`${d}T00:00:00`) : new Date(d);
  return value.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
};

export default function PlanDetail() {
  const { id } = useParams();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("daily");

  useEffect(() => {
    api.get(`/plans/${id}`).then(({ data }) => setPlan(data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="skeleton tall" />;
  if (!plan) return <div className="card empty-state"><h3>Plan not found</h3><Link to="/plans" className="btn btn-primary">Back to plans</Link></div>;

  const p = plan.plan || {};
  const days = (p.dailyPlan || []).filter((d) => d.blocks?.length);
  const totalSessions = days.reduce((sum, d) => sum + (d.blocks?.length || 0), 0);

  return (
    <>
      <div className="plan-hero">
        <Link to="/plans" className="back-link"><ArrowLeft size={15} /> All plans</Link>
        <div className="plan-hero-row">
          <div>
            <div className="eyebrow">{plan.source === "gemini" ? "Generated with Gemini" : "Smart planner"} · {prettyDate(plan.startDate)} – {prettyDate(plan.endDate)}</div>
            <h1>{plan.title}</h1>
            <p className="muted">{p.summary || plan.goal}</p>
          </div>
          <div className="plan-hero-stats">
            <div><strong>{days.length}</strong><span>study days</span></div>
            <div><strong>{totalSessions}</strong><span>focus blocks</span></div>
            <div><strong>{plan.dailyHours}h</strong><span>daily avg</span></div>
          </div>
        </div>
      </div>

      <div className="tabs">
        {[["daily", "Daily plan", CalendarDays], ["weekly", "Weekly rhythm", BookOpenCheck], ["revision", "Revision", RotateCcw], ["priority", "Priority", Target]].map(([key, label, Icon]) => (
          <button key={key} className={`tab ${tab === key ? "active" : ""}`} onClick={() => setTab(key)}><Icon size={15} />{label}</button>
        ))}
      </div>

      {tab === "daily" && (
        <div className="daily-list">
          {days.length === 0 && <p className="muted">No study blocks in this plan.</p>}
          {days.map((day, i) => (
            <div className="day-card" key={`${day.date}-${i}`}>
              <div className="day-card-head"><div><strong>{prettyDate(day.date)}</strong><span>{day.day}</span></div><div className="pill"><Clock3 size={12} /> {day.totalHours}h</div></div>
              <div className="blocks">
                {day.blocks.map((b, j) => (
                  <div className="block" key={j}>
                    <div className="block-time">{b.time}</div>
                    <div className="block-line"><i /></div>
                    <div className="block-main"><strong>{b.subject}</strong><span>{b.activity}</span></div>
                    <div className="block-dur">{b.duration} min</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "weekly" && (
        <div className="week-grid">
          {(p.weeklyPlan || []).map((d) => (
            <div className="week-card" key={d.day}><div className="week-day">{d.day}</div><div className="week-hours">{d.hours}h</div><div className="week-focus">{(d.focus || []).map((f) => <span className="pill" key={f}>{f}</span>)}</div><p className="tiny muted">{d.note}</p></div>
          ))}
        </div>
      )}

      {tab === "revision" && (
        <div className="card">
          <div className="card-head"><div><div className="eyebrow">Spaced repetition</div><h2>Revision schedule</h2></div></div>
          {(p.revisionSchedule || []).length === 0 ? <p className="muted">No revision slots generated.</p> : (
            <div className="revision-list">
              {p.revisionSchedule.map((r, i) => (
                <div className="revision-row" key={i}><div className="revision-date">{prettyDate(r.date)}</div><div><strong>{r.subject}</strong><span>{r.topic}</span></div><RotateCcw size={16} /></div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "priority" && (
        <div className="priority-layout">
          <div className="card">
            <div className="card-head"><div><div className="eyebrow">Where to start</div><h2>Subject priority</h2></div></div>
            <div className="priority-list">
              {(p.priorityOrder || []).map((item, i) => (
                <div className="priority-row" key={i}><div className="rank">{String(item.priority || i + 1).padStart(2, "0")}</div><div><strong>{item.subject}</strong><span>{item.reason}</span></div></div>
              ))}
            </div>
          </div>
          <div className="card tips-card">
            <div className="card-head"><div><div className="eyebrow">Keep it sane</div><h2>Study tips</h2></div><Lightbulb size={19} /></div>
            <ul className="tips">{(p.tips || []).map((t, i) => <li key={i}><Sparkles size={14} />{t}</li>)}</ul>
          </div>
        </div>
      )}
    </>
  );
}
