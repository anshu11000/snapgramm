import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

const links = [
  ["/", "⌂", "Home"], ["/explore", "⌕", "Explore"], ["/create", "＋", "Create"], ["/saved", "▣", "Saved"]
];
export default function Layout() {
  const { user, logout } = useAuth();
  const [menu, setMenu] = useState(false);
  const navigate = useNavigate();
  return <div className="app-shell">
    <aside className="sidebar">
      <button className="brand" onClick={() => navigate("/")}>snap<span>gram</span><i>✳</i></button>
      <nav>{links.map(([to, icon, label]) => <NavLink key={to} to={to} end={to === "/"}><b>{icon}</b>{label}</NavLink>)}
        {user?.role === "admin" && <NavLink to="/admin"><b>⌘</b>Admin</NavLink>}
      </nav>
      <div className="side-bottom">
        <NavLink to={`/profile/${user.username}`}><img src={user.avatar} /> <span><strong>{user.name}</strong><small>@{user.username}</small></span></NavLink>
        <button className="logout-link" onClick={async () => { await logout(); navigate("/login"); }}>↗ <span>Log out</span></button>
      </div>
    </aside>
    <main className="main-area"><header className="mobile-header"><button className="brand" onClick={() => navigate("/")}>snap<span>gram</span><i>✳</i></button><button onClick={() => setMenu(!menu)}>☰</button></header>
      {menu && <div className="mobile-menu">{links.map(([to,,label]) => <NavLink onClick={() => setMenu(false)} to={to} key={to}>{label}</NavLink>)}</div>}
      <Outlet />
    </main>
  </div>;
}
