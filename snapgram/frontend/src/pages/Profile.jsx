import { useEffect,useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/PostCard";

export default function Profile(){
 const {username}=useParams();const {user,updateUser}=useAuth();const [data,setData]=useState(null);const [tab,setTab]=useState("posts");const [editing,setEditing]=useState(false);const [form,setForm]=useState({name:"",bio:"",avatar:""});const [closeFriends,setCloseFriends]=useState([]);
 const load=()=>api.get(`/users/${username}`).then(d=>{setData(d);setForm({name:d.user.name,bio:d.user.bio,avatar:d.user.avatar});});
 useEffect(()=>{load();},[username]);
 useEffect(()=>{if(data?.isMe)api.get("/users/close-friends").then(setCloseFriends).catch(()=>{});},[data?.isMe]);
 if(!data)return <div className="empty-state">Loading profile...</div>;
 const follow=async()=>{await api.post(`/users/${data.user._id}/follow`);load();};
 const save=async e=>{e.preventDefault();const d=await api.put("/users/profile",form);updateUser(d.user);setEditing(false);load();};
 const toggleCF=async id=>{await api.post(`/users/${id}/close-friend`);api.get("/users/close-friends").then(setCloseFriends);};
 return <div className="page-container"><section className="profile-header"><img className="profile-avatar" src={data.user.avatar}/><div className="profile-info"><div className="profile-title"><h1>{data.user.name}</h1>{data.isMe?<button className="outline-button" onClick={()=>setEditing(true)}>Edit profile</button>:<button className="primary-button small-button" onClick={follow}>{data.isFollowing?"Following":"Follow"}</button>}</div><p className="handle">@{data.user.username}</p><div className="profile-stats"><span><b>{data.stats.posts}</b> posts</span><span><b>{data.stats.followers}</b> followers</span><span><b>{data.stats.following}</b> following</span></div><p>{data.user.bio||"Sharing little moments."}</p></div></section>
 <div className="tabs profile-tabs"><button className={tab==="posts"?"selected":""} onClick={()=>setTab("posts")}>▦ Posts</button>{data.isMe&&<button className={tab==="close"?"selected":""} onClick={()=>setTab("close")}>✳ Close Friends</button>}</div>
 {tab==="posts"?<div className="profile-grid">{data.posts.map(p=><div className="profile-tile" key={p._id}><img src={p.imageUrl}/><span>♥ {p.likes.length}</span></div>)}</div>:<div className="people-grid">{closeFriends.map(u=><div className="person-card" key={u._id}><img src={u.avatar}/><b>{u.name}</b><small>@{u.username}</small><button className="outline-button" onClick={()=>toggleCF(u._id)}>Remove</button></div>)}</div>}
 {editing&&<div className="modal-backdrop"><form className="modal" onSubmit={save}><button type="button" className="modal-close" onClick={()=>setEditing(false)}>×</button><h2>Edit profile</h2><label>Name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Avatar URL<input value={form.avatar} onChange={e=>setForm({...form,avatar:e.target.value})}/></label><label>Bio<textarea value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})}/></label><button className="primary-button">Save changes</button></form></div>}
 </div>;
}
