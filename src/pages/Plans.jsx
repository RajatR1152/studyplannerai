import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowUpRight, Layers3, Sparkles, Trash2 } from "lucide-react";
import api, { getError } from "../api/axios.js";
import PageHeader from "../components/PageHeader.jsx";
import EmptyState from "../components/EmptyState.jsx";

const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function Plans() {
  const [plans, setPlans] = useState([]);
  const load = () => api.get("/plans").then(({ data }) => setPlans(data));
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!confirm("Delete this saved plan?")) return;
    try { await api.delete(`/plans/${id}`); toast.success("Plan deleted"); load(); }
    catch (err) { toast.error(getError(err)); }
  };

  return (
    <>
      <PageHeader eyebrow="Your library" title="Saved plans" subtitle="Every plan is a snapshot of your intentions. Revisit, compare, or start fresh." action={<Link to="/generate" className="btn btn-primary"><Sparkles size={16} /> New plan</Link>} />
      {plans.length === 0 ? (
        <EmptyState icon={Layers3} title="No saved plans" text="Generate your first AI study plan and it will be saved here automatically." action={<Link to="/generate" className="btn btn-primary">Generate plan</Link>} />
      ) : (
        <div className="plans-grid">
          {plans.map((p) => (
            <div className="plan-card" key={p._id}>
              <div className="plan-card-top"><span className={`source-badge ${p.source}`}>{p.source === "gemini" ? "Gemini AI" : "Smart planner"}</span><button className="icon-btn danger" onClick={() => remove(p._id)}><Trash2 size={15} /></button></div>
              <h3>{p.title}</h3>
              <p className="muted small">{p.goal || "Personalized study schedule"}</p>
              <div className="plan-dates">{fmt(p.startDate)} <span>→</span> {fmt(p.endDate)}</div>
              <Link to={`/plans/${p._id}`} className="btn btn-soft full">Open plan <ArrowUpRight size={15} /></Link>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
