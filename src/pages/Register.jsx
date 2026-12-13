import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import toast from "react-hot-toast";
import { ArrowRight, LockKeyhole, Mail, Sparkles, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { getError } from "../api/axios.js";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters");
    try { await register(form.name, form.email, form.password); toast.success("Account created. Let's plan!"); navigate("/"); }
    catch (err) { toast.error(getError(err)); }
  };

  return (
    <div className="auth-page">
      <div className="bg-orb orb-one" /><div className="bg-orb orb-two" />
      <div className="auth-card">
        <div className="auth-brand"><div className="brand-mark"><Sparkles size={22} /></div><strong>StudyFlow<span>AI</span></strong></div>
        <div className="eyebrow">Start free</div>
        <h1>Your best semester<br /><em>starts with a plan.</em></h1>
        <p className="muted">Add your subjects once. Get a realistic study system in seconds.</p>
        <form onSubmit={submit} className="stack">
          <label className="field"><span>Full name</span><div className="input-icon"><UserRound size={16} /><input required placeholder="Aarav Sharma" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div></label>
          <label className="field"><span>Email</span><div className="input-icon"><Mail size={16} /><input type="email" required placeholder="you@college.edu" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div></label>
          <label className="field"><span>Password</span><div className="input-icon"><LockKeyhole size={16} /><input type="password" required minLength={6} placeholder="At least 6 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div></label>
          <button className="btn btn-primary full" disabled={loading}>{loading ? "Creating account…" : <>Create account <ArrowRight size={16} /></>}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
      <div className="auth-aside">
        <div className="floating-card fc-one"><Sparkles size={18} /><div><strong>No blank-page anxiety</strong><small>Every session gets a clear next action</small></div></div>
        <div className="floating-card fc-two"><strong>Weak subjects first</strong><small>Priority based on difficulty + exams</small></div>
        <div className="quote">“Small daily wins compound into big results.”</div>
      </div>
    </div>
  );
}
