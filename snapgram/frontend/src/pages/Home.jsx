import { useEffect, useState } from "react";
import { api } from "../api";
import PostCard from "../components/PostCard";
import StoryBar from "../components/StoryBar";
import { Link } from "react-router-dom";

export default function Home(){
  const [posts,setPosts]=useState([]);const [people,setPeople]=useState([]);const [loading,setLoading]=useState(true);
  useEffect(()=>{Promise.all([api.get("/posts/feed"),api.get("/users/search")]).then(([p,u])=>{setPosts(p);setPeople(u.slice(0,5));}).catch(e=>console.error(e)).finally(()=>setLoading(false));},[]);
  return <div className="content-layout"><section className="feed-column"><div className="page-heading"><div><span className="eyebrow">YOUR DAILY DOSE</span><h1>Home feed</h1></div><span className="today-label">{new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}</span></div><StoryBar/>{loading?<div className="empty-state">Loading your feed...</div>:posts.length?<div className="post-list">{posts.map(p=><PostCard key={p._id} post={p} onDelete={id=>setPosts(posts.filter(x=>x._id!==id))}/>)}</div>:<div className="empty-state"><div className="empty-icon">✳</div><h2>Your feed starts here</h2><p>Follow people to see their photos and stories.</p><Link className="primary-button inline-button" to="/explore">Explore people</Link></div>}</section>
    <aside className="right-rail"><div className="rail-title">PEOPLE TO DISCOVER <Link to="/explore">See all</Link></div>{people.map(p=><Link className="suggestion" key={p._id} to={`/profile/${p.username}`}><img src={p.avatar}/><span><b>{p.username}</b><small>{p.name}</small></span><em>View</em></Link>)}<div className="rail-note">A little inspiration goes a long way. ✨</div></aside></div>;
}
