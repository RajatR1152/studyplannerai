import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Clock3, Save } from "lucide-react";
import api, { getError } from "../api/axios.js";
import PageHeader from "../components/PageHeader.jsx";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function Availability() {
  const [schedule, setSchedule] = useState(DAYS.map((day) => ({ day, hours: 2 })));
  const [saving, setSaving] = useState(false);
  const [total, setTotal] = useState(14);

  useEffect(() => {
    api.get("/availability").then(({ data }) => {
      if (data.schedule?.length) setSchedule(data.schedule);
    });
  }, []);

  useEffect(() => setTotal(schedule.reduce((s, d) => s + Number(d.hours || 0), 0)), [schedule]);

  const change = (day, hours) => setSchedule((prev) => prev.map((d) => d.day === day ? { ...d, hours: Number(hours) } : d));

  const save = async () => {
    setSaving(true);
    try { await api.put("/availability", { schedule }); toast.success("Weekly availability saved"); }
    catch (err) { toast.error(getError(err)); }
    finally { setSaving(false); }
  };

  return (
    <>
      <PageHeader eyebrow="Real life" title="Weekly availability" subtitle="Be honest about free hours. A plan you can follow beats a perfect plan you cannot." action={<button className="btn btn-primary" onClick={save} disabled={saving}><Save size={16} /> {saving ? "Saving…" : "Save schedule"}</button>} />
      <div className="availability-layout">
        <section className="card">
          <div className="card-head"><div><div className="eyebrow">Mon – Sun</div><h2>Free study hours</h2></div><div className="hours-total"><Clock3 size={16} /> {total}h / week</div></div>
          <div className="days-list">
            {schedule.map(({ day, hours }) => (
              <div className="day-row" key={day}>
                <div className="day-name">{day}</div>
                <input type="range" min="0" max="12" step="0.5" value={hours} onChange={(e) => change(day, e.target.value)} style={{ "--pct": `${(hours / 12) * 100}%` }} />
                <div className="hours-box"><input type="number" min="0" max="16" step="0.5" value={hours} onChange={(e) => change(day, e.target.value)} /><span>h</span></div>
              </div>
            ))}
          </div>
        </section>
        <aside className="card advice-card">
          <div className="eyebrow">A gentle reality check</div>
          <h2>Build around your energy.</h2>
          <p className="muted small">Most students can sustain 2–4 focused hours on weekdays and 4–6 on weekends. More is fine, but protect sleep and breaks.</p>
          <div className="advice-metric"><strong>{total}</strong><span>hours planned this week</span></div>
          <div className="advice-meter"><b style={{ width: `${Math.min(100, (total / 56) * 100)}%` }} /></div>
          <p className="tiny muted">{total > 42 ? "That is an intense load. Consider leaving one lighter day." : "A balanced, sustainable load."}</p>
        </aside>
      </div>
    </>
  );
}
