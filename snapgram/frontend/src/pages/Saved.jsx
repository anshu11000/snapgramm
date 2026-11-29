import { useEffect,useState } from "react";
import { api } from "../api";
import PostCard from "../components/PostCard";
export default function Saved(){const [posts,setPosts]=useState([]);useEffect(()=>{api.get("/users/saved").then(setPosts).catch(()=>{});},[]);return <div className="page-container narrow"><div className="page-heading"><div><span className="eyebrow">YOUR PERSONAL COLLECTION</span><h1>Saved posts</h1></div></div>{posts.length?<div className="post-list">{posts.map(p=><PostCard key={p._id} post={p}/>)}</div>:<div className="empty-state"><div className="empty-icon">▣</div><h2>Nothing saved yet</h2><p>Tap the save icon on a post to keep it here.</p></div>}</div>}
