import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../App'
import { auth as authAPI } from '../api'

const AVATARS = ['💪', '🏃', '🚴', '🏊', '🧘', '⚽', '🎯', '🔥', '⚡', '🌟']

export default function Auth() {
    const [tab, setTab] = useState('login')
    const [form, setForm] = useState({ username: '', email: '', password: '', age: '', weight: '', height: '', fitness_goal: 'lose weight', avatar: '💪' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const { login } = useAuth()
    const navigate = useNavigate()

    const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

    const submit = async e => {
        e.preventDefault()
        setLoading(true); setError('')
        try {
            let res
            if (tab === 'login') {
                res = await authAPI.login({ username: form.username, password: form.password })
            } else {
                res = await authAPI.register({ ...form, age: +form.age, weight: +form.weight, height: +form.height })
            }
            login(res.data.token, res.data.user)
            navigate('/dashboard')
        } catch (e) {
            const msg =
                e.response?.data?.error ||
                e.response?.data?.msg ||
                e.message ||
                'Something went wrong'
            setError(msg)
        } finally { setLoading(false) }
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <div className="logo-big">🔥</div>
                    <h1>FitTrack</h1>
                    <p>Your personal fitness companion</p>
                </div>

                <div className="auth-tabs">
                    <div className={`auth-tab${tab === 'login' ? ' active' : ''}`} onClick={() => setTab('login')}>Login</div>
                    <div className={`auth-tab${tab === 'register' ? ' active' : ''}`} onClick={() => setTab('register')}>Register</div>
                </div>

                <form onSubmit={submit}>
                    <div className="form-group">
                        <label className="form-label">Username</label>
                        <input className="form-input" placeholder="Enter username" value={form.username} onChange={set('username')} required />
                    </div>

                    {tab === 'register' && (
                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input className="form-input" type="email" placeholder="Enter email" value={form.email} onChange={set('email')} required />
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input className="form-input" type="password" placeholder="Enter password" value={form.password} onChange={set('password')} required />
                    </div>

                    {tab === 'register' && (
                        <>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Age</label>
                                    <input className="form-input" type="number" placeholder="25" value={form.age} onChange={set('age')} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Weight (kg)</label>
                                    <input className="form-input" type="number" placeholder="70" value={form.weight} onChange={set('weight')} />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Height (cm)</label>
                                    <input className="form-input" type="number" placeholder="175" value={form.height} onChange={set('height')} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Fitness Goal</label>
                                    <select className="form-select" value={form.fitness_goal} onChange={set('fitness_goal')}>
                                        <option>lose weight</option>
                                        <option>build muscle</option>
                                        <option>improve endurance</option>
                                        <option>stay healthy</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Choose Avatar</label>
                                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                    {AVATARS.map(a => (
                                        <div key={a} onClick={() => setForm(f => ({ ...f, avatar: a }))}
                                            style={{ cursor: 'pointer', fontSize: 24, width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: form.avatar === a ? 'rgba(108,99,255,0.3)' : 'var(--bg2)', border: form.avatar === a ? '2px solid var(--primary)' : '2px solid transparent', transition: 'all 0.2s' }}>
                                            {a}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}

                    {error && <div style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 14, padding: '10px 14px', background: 'rgba(255,71,87,0.1)', borderRadius: 8 }}>{error}</div>}

                    <button className="btn btn-primary btn-lg" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
                        {loading ? '...' : tab === 'login' ? '🚀 Sign In' : '✨ Create Account'}
                    </button>
                </form>
            </div>
        </div>
    )
}
