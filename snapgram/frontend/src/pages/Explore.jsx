import { useEffect,useState } from "react";
import { api } from "../api";
import { Link } from "react-router-dom";
import PostCard from "../components/PostCard";

export default function Explore(){
 const [posts,setPosts]=useState([]);const [users,setUsers]=useState([]);const [q,setQ]=useState("");const [tab,setTab]=useState("posts");
 useEffect(()=>{api.get("/posts/explore").then(setPosts).catch(()=>{});},[]);
 useEffect(()=>{const t=setTimeout(()=>api.get(`/users/search?q=${encodeURIComponent(q)}`).then(setUsers).catch(()=>{}),250);return()=>clearTimeout(t);},[q]);
 return <div className="page-container"><div className="page-heading"><div><span className="eyebrow">FIND YOUR INSPIRATION</span><h1>Explore</h1></div></div><div className="search-box"><span>⌕</span><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search people by name or username..."/></div><div className="tabs"><button className={tab==="posts"?"selected":""} onClick={()=>setTab("posts")}>Popular posts</button><button className={tab==="people"?"selected":""} onClick={()=>setTab("people")}>People</button></div>
 {tab==="people"?<div className="people-grid">{users.map(u=><Link className="person-card" to={`/profile/${u.username}`} key={u._id}><img src={u.avatar}/><b>{u.name}</b><small>@{u.username}</small><span>View profile ↗</span></Link>)}</div>:<div className="explore-grid">{posts.map(p=><button key={p._id} className="explore-tile" onClick={()=>setTab("post-"+p._id)}><img src={p.imageUrl}/><span>♥ {p.likes?.length||0}</span></button>)}</div>}
 {tab.startsWith("post-")&&<div className="modal-backdrop" onClick={()=>setTab("posts")}><div className="modal post-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setTab("posts")}>×</button><PostCard post={posts.find(p=>p._id===tab.slice(5))}/></div></div>}
 </div>;
}
