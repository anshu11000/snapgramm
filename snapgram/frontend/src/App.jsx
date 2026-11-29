import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import { Login, Register } from "./pages/AuthPages";
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import Create from "./pages/Create";
import Profile from "./pages/Profile";
import Saved from "./pages/Saved";
import Admin from "./pages/Admin";

function Protected(){const {user,loading}=useAuth();if(loading)return <div className="loading-screen"><div className="brand">snap<span>gram</span><i>✳</i></div><p>Getting your moments ready...</p></div>;return user?<Outlet/>:<Navigate to="/login" replace/>;}
function AdminRoute(){const {user}=useAuth();return user?.role==="admin"?<Admin/>:<Navigate to="/" replace/>;}
function AppRoutes(){return <Routes><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route element={<Protected/>}><Route element={<Layout/>}><Route index element={<Home/>}/><Route path="explore" element={<Explore/>}/><Route path="create" element={<Create/>}/><Route path="saved" element={<Saved/>}/><Route path="profile/:username" element={<Profile/>}/><Route path="admin" element={<AdminRoute/>}/></Route></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes>;}
export default function App(){return <AuthProvider><BrowserRouter><AppRoutes/></BrowserRouter></AuthProvider>;}
