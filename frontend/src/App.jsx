import { useState, useContext, createContext, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Activities from './pages/Activities'
import Workouts from './pages/Workouts'
import Goals from './pages/Goals'
import Social from './pages/Social'
import { auth as authAPI } from './api'

const AuthCtx = createContext(null)
export const useAuth = () => useContext(AuthCtx)

function Sidebar() {
    const { user, logout } = useAuth()
    const nav = [
        { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
        { to: '/activities', icon: '🏃', label: 'Activities' },
        { to: '/workouts', icon: '💪', label: 'Workouts' },
        { to: '/goals', icon: '🎯', label: 'Goals' },
        { to: '/social', icon: '👥', label: 'Social' },
    ]
    return (
        <div className="sidebar">
            <div className="sidebar-logo">
                <div className="logo-icon">🔥</div>
                <span>FitTrack</span>
            </div>
            <nav className="nav-items">
                {nav.map(n => (
                    <NavLink key={n.to} to={n.to} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                        <span className="nav-icon">{n.icon}</span>
                        <span>{n.label}</span>
                    </NavLink>
                ))}
            </nav>
            <div className="sidebar-user" onClick={logout} title="Click to logout">
                <div className="avatar">{user?.avatar || '💪'}</div>
                <div className="user-info">
                    <div className="user-name">{user?.username || 'User'}</div>
                    <div className="user-role">Click to logout</div>
                </div>
            </div>
        </div>
    )
}

function PrivateLayout() {
    const { user } = useAuth()
    if (!user) return <Navigate to="/auth" />
    return (
        <div className="app-layout">
            <Sidebar />
            <div className="main-content">
                <Routes>
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="activities" element={<Activities />} />
                    <Route path="workouts" element={<Workouts />} />
                    <Route path="goals" element={<Goals />} />
                    <Route path="social" element={<Social />} />
                    <Route path="*" element={<Navigate to="dashboard" />} />
                </Routes>
            </div>
        </div>
    )
}

export default function App() {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (token) {
            authAPI.profile().then(r => setUser(r.data)).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false))
        } else setLoading(false)
    }, [])

    const login = (token, userData) => {
        localStorage.setItem('token', token)
        setUser(userData)
    }

    const logout = () => {
        localStorage.removeItem('token')
        setUser(null)
    }

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><div className="spinner" /></div>

    return (
        <AuthCtx.Provider value={{ user, setUser, login, logout }}>
            <BrowserRouter>
                <Routes>
                    <Route path="/auth" element={user ? <Navigate to="/dashboard" /> : <Auth />} />
                    <Route path="/*" element={<PrivateLayout />} />
                </Routes>
            </BrowserRouter>
        </AuthCtx.Provider>
    )
}
