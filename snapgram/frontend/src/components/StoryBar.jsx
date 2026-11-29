import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function StoryBar() {
  const { user } = useAuth();
  const [stories, setStories] = useState([]);
  const [active, setActive] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [visibility, setVisibility] = useState("followers");
  const load = () => api.get("/stories").then(setStories).catch(() => {});
  useEffect(() => { load(); }, []);
  const create = async e => { e.preventDefault(); try { await api.post("/stories", { imageUrl, caption, visibility }); setImageUrl(""); setCaption(""); setShowCreate(false); load(); } catch(e) { alert(e.message); } };
  const owners = [...new Map(stories.map(s => [s.author._id, s.author])).values()];
  return <><section className="stories"><button className="story add-story" onClick={() => setShowCreate(true)}><span className="story-ring"><img src={user.avatar}/><i>+</i></span><small>Your story</small></button>
    {owners.map(owner => <button className="story" key={owner._id} onClick={() => setActive(stories.filter(s => s.author._id === owner._id)[0])}><span className="story-ring"><img src={owner.avatar}/></span><small>{owner.username}</small></button>)}
  </section>
  {showCreate && <div className="modal-backdrop"><form className="modal" onSubmit={create}><button type="button" className="modal-close" onClick={() => setShowCreate(false)}>×</button><h2>Add a story</h2><label>Image URL<input required type="url" value={imageUrl} onChange={e=>setImageUrl(e.target.value)} placeholder="https://..."/></label><label>Caption<input value={caption} onChange={e=>setCaption(e.target.value)} placeholder="A little moment..."/></label><label>Visibility<select value={visibility} onChange={e=>setVisibility(e.target.value)}><option value="followers">Followers</option><option value="closeFriends">Close Friends</option></select></label><button className="primary-button">Share story</button></form></div>}
  {active && <div className="modal-backdrop story-view" onClick={() => setActive(null)}><div className="story-view-card" onClick={e=>e.stopPropagation()}><img src={active.imageUrl}/><div><b>@{active.author.username}</b><p>{active.caption}</p><small>Disappears after 24 hours</small></div><button onClick={() => setActive(null)}>×</button></div></div>}
  </>;
}
