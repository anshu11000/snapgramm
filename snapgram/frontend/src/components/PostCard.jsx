import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function PostCard({ post, onDelete }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(post.likes?.some(x => String(x._id || x) === user._id));
  const [saved, setSaved] = useState(post.savedBy?.some(x => String(x) === user._id));
  const [likes, setLikes] = useState(post.likes?.length || 0);
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [showComments, setShowComments] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (showComments) api.get(`/posts/${post._id}/comments`).then(setComments).catch(() => {}); }, [showComments, post._id]);
  const like = async () => { const d = await api.post(`/posts/${post._id}/like`); setLiked(d.liked); setLikes(d.likesCount); };
  const save = async () => { const d = await api.post(`/posts/${post._id}/save`); setSaved(d.saved); };
  const comment = async e => { e.preventDefault(); if (!text.trim()) return; const d = await api.post(`/posts/${post._id}/comments`, { text }); setComments([...comments, d]); setText(""); setShowComments(true); };
  const remove = async () => { if (!confirm("Delete this post?")) return; setBusy(true); try { await api.delete(`/posts/${post._id}`); onDelete?.(post._id); } catch(e) { alert(e.message); } finally { setBusy(false); } };
  return <article className="post-card">
    <div className="post-head"><Link to={`/profile/${post.author?.username}`} className="user-mini"><img src={post.author?.avatar} /><span><strong>{post.author?.username}</strong><small>{new Date(post.createdAt).toLocaleDateString()}</small></span></Link>
      {(post.author?._id === user._id || user.role === "admin") && <button className="icon-button" disabled={busy} onClick={remove}>•••</button>}
    </div>
    <img className="post-image" src={post.imageUrl} alt={post.caption || "Shared post"} loading="lazy" onError={e => e.currentTarget.src = "https://placehold.co/900x700?text=Image+unavailable"} />
    <div className="post-actions"><div><button className={liked ? "action active" : "action"} onClick={like}>{liked ? "♥" : "♡"}</button><button className="action" onClick={() => setShowComments(!showComments)}>▢</button></div><button className={saved ? "action active" : "action"} onClick={save}>{saved ? "▣" : "♧"}</button></div>
    <div className="post-copy"><strong>{likes.toLocaleString()} likes</strong>{post.caption && <p><b>{post.author?.username}</b> {post.caption}</p>}
      <button className="muted-button" onClick={() => setShowComments(!showComments)}>{showComments ? "Hide comments" : `View comments${comments.length ? ` (${comments.length})` : ""}`}</button>
      {showComments && <div className="comments">{comments.map(c => <p key={c._id}><b>{c.author.username}</b> {c.text}</p>)}<form onSubmit={comment} className="comment-form"><input value={text} onChange={e => setText(e.target.value)} placeholder="Add a comment..." maxLength="300"/><button disabled={!text.trim()}>Post</button></form></div>}
    </div>
  </article>;
}
