import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Login() {
  const { user, login } = useAuth(); const navigate = useNavigate();
  const [form,setForm]=useState({email:"",password:""}); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  if(user) return <Navigate to="/" replace/>;
  const submit=async e=>{e.preventDefault();setError("");setBusy(true);try{await login(form.email,form.password);navigate("/");}catch(e){setError(e.message);}finally{setBusy(false);}};
  return <AuthShell><h1>Welcome back<span>.</span></h1><p className="auth-sub">Your people, your moments, all in one place.</p><form onSubmit={submit}><label>Email address<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label><label>Password<input required type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Your password"/></label>{error&&<p className="error-text">{error}</p>}<button className="primary-button" disabled={busy}>{busy?"Signing in...":"Sign in"}</button></form><p className="auth-foot">New to Snapgram? <Link to="/register">Create an account</Link></p></AuthShell>;
}
export function Register() {
  const { user, register }=useAuth(); const navigate=useNavigate();
  const [form,setForm]=useState({name:"",username:"",email:"",password:""});const [error,setError]=useState("");const [busy,setBusy]=useState(false);
  if(user)return <Navigate to="/" replace/>;
  const submit=async e=>{e.preventDefault();setError("");setBusy(true);try{await register(form);navigate("/");}catch(e){setError(e.message);}finally{setBusy(false);}};
  return <AuthShell><h1>Join the moment<span>.</span></h1><p className="auth-sub">Create your space and share what matters.</p><form onSubmit={submit}><label>Your name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Username<input required minLength="3" value={form.username} onChange={e=>setForm({...form,username:e.target.value})} placeholder="yourname"/></label><label>Email address<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Password<input required minLength="8" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters"/></label>{error&&<p className="error-text">{error}</p>}<button className="primary-button" disabled={busy}>{busy?"Creating account...":"Create account"}</button></form><p className="auth-foot">Already have an account? <Link to="/login">Sign in</Link></p></AuthShell>;
}
function AuthShell({children}){return <div className="auth-page"><div className="auth-art"><div className="brand large">snap<span>gram</span><i>✳</i></div><h2>Moments become memories when they're shared.</h2><p>Find your people. Tell your story. Keep the good close.</p><div className="art-orbit"><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240"/><img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240"/><img src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=240"/></div></div><div className="auth-form-wrap"><div className="auth-form">{children}</div></div></div>}
