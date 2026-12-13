import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import toast from "react-hot-toast";
import { ArrowRight, LockKeyhole, Mail, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { getError } from "../api/axios.js";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try { await login(form.email, form.password); toast.success("Welcome back!"); navigate("/"); }
    catch (err) { toast.error(getError(err)); }
  };

  return (
    <div className="auth-page">
      <div className="bg-orb orb-one" /><div className="bg-orb orb-two" />
      <div className="auth-card">
        <div className="auth-brand"><div className="brand-mark"><Sparkles size={22} /></div><strong>StudyFlow<span>AI</span></strong></div>
        <div className="eyebrow">Welcome back</div>
        <h1>Turn deadlines into a<br /><em>calm daily plan.</em></h1>
        <p className="muted">Personalized schedules, revision cycles, and priorities — generated around your real life.</p>
        <form onSubmit={submit} className="stack">
          <label className="field"><span>Email</span><div className="input-icon"><Mail size={16} /><input type="email" required placeholder="you@college.edu" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div></label>
          <label className="field"><span>Password</span><div className="input-icon"><LockKeyhole size={16} /><input type="password" required placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div></label>
          <button className="btn btn-primary full" disabled={loading}>{loading ? "Signing in…" : <>Sign in <ArrowRight size={16} /></>}</button>
        </form>
        <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
      </div>
      <div className="auth-aside">
        <div className="floating-card fc-one"><Sparkles size={18} /><div><strong>Gemini-powered</strong><small>Plans built around your syllabus</small></div></div>
        <div className="floating-card fc-two"><strong>14-day plan</strong><small>Daily blocks · revision · tips</small></div>
        <div className="quote">“A goal without a schedule is just a wish.”</div>
      </div>
    </div>
  );
}
