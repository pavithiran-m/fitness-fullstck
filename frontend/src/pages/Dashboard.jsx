import { useState, useEffect } from 'react'
import { activities as actAPI, goals as goalsAPI } from '../api'
import { useAuth } from '../App'

export default function Dashboard() {
    const { user } = useAuth()
    const [stats, setStats] = useState(null)
    const [recentActs, setRecentActs] = useState([])
    const [goals, setGoals] = useState([])

    useEffect(() => {
        actAPI.stats().then(r => setStats(r.data))
        actAPI.list().then(r => setRecentActs(r.data.slice(0, 5)))
        goalsAPI.list().then(r => setGoals(r.data.slice(0, 3)))
    }, [])

    const ICONS = { running: '🏃', walking: '🚶', cycling: '🚴', swimming: '🏊', gym: '💪', yoga: '🧘', hiking: '🥾', dancing: '💃', other: '⚡' }
    const BG = { running: 'bg-orange', walking: 'bg-green', cycling: 'bg-blue', swimming: 'bg-blue', gym: 'bg-purple', yoga: 'bg-pink', other: 'bg-purple' }

    const hour = new Date().getHours()
    const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening'

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: 28, display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ fontSize: 48 }}>{user?.avatar || '💪'}</div>
                <div>
                    <h1 style={{ fontSize: 28, fontWeight: 800 }}>{greeting}, {user?.username}! 👋</h1>
                    <p style={{ color: 'var(--text2)', marginTop: 4 }}>
                        Goal: <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{user?.fitness_goal || 'Stay healthy'}</span>
                    </p>
                </div>
            </div>

            {/* Stats row */}
            <div className="card-grid grid-4" style={{ marginBottom: 28 }}>
                {[
                    { icon: '🏃', label: 'Total Activities', value: stats?.total_activities ?? '—', bg: 'bg-purple' },
                    { icon: '🔥', label: 'Calories Burned', value: stats ? `${stats.total_calories} kcal` : '—', bg: 'bg-orange' },
                    { icon: '📍', label: 'Distance', value: stats ? `${stats.total_distance} km` : '—', bg: 'bg-green' },
                    { icon: '⏱️', label: 'Active Minutes', value: stats ? `${stats.total_duration} min` : '—', bg: 'bg-blue' },
                ].map(s => (
                    <div key={s.label} className="stat-card">
                        <div className={`stat-icon ${s.bg}`}>{s.icon}</div>
                        <div className="stat-info">
                            <div className="stat-value">{s.value}</div>
                            <div className="stat-label">{s.label}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="card-grid grid-2">
                {/* Recent Activities */}
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <h2 style={{ fontSize: 16, fontWeight: 700 }}>Recent Activities</h2>
                        <a href="/activities" style={{ color: 'var(--primary)', fontSize: 13, textDecoration: 'none' }}>View all →</a>
                    </div>
                    {recentActs.length === 0 ? (
                        <div className="empty-state" style={{ padding: 24 }}>
                            <div className="empty-icon">🏃</div>
                            <p>No activities yet. Log your first workout!</p>
                        </div>
                    ) : recentActs.map(a => (
                        <div key={a.id} className="activity-item">
                            <div className={`activity-icon ${BG[a.type] || 'bg-purple'}`}>{ICONS[a.type] || '⚡'}</div>
                            <div className="activity-info">
                                <div className="activity-type">{a.type}</div>
                                <div className="activity-meta">{new Date(a.date).toLocaleDateString()}</div>
                            </div>
                            <div className="activity-stats">
                                {a.duration && <div className="activity-stat"><div className="val">{a.duration}m</div><div className="lbl">Duration</div></div>}
                                {a.calories && <div className="activity-stat"><div className="val">{a.calories}</div><div className="lbl">kcal</div></div>}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Goals progress */}
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <h2 style={{ fontSize: 16, fontWeight: 700 }}>Active Goals</h2>
                        <a href="/goals" style={{ color: 'var(--primary)', fontSize: 13, textDecoration: 'none' }}>View all →</a>
                    </div>
                    {goals.length === 0 ? (
                        <div className="empty-state" style={{ padding: 24 }}>
                            <div className="empty-icon">🎯</div>
                            <p>Set your first fitness goal!</p>
                        </div>
                    ) : goals.map(g => (
                        <div key={g.id} style={{ marginBottom: 20 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                <div style={{ fontWeight: 600, fontSize: 14 }}>{g.title}</div>
                                <div style={{ fontSize: 12, color: 'var(--text2)' }}>{g.current_value}/{g.target_value} {g.unit}</div>
                            </div>
                            <div className="progress-bar">
                                <div className="progress-fill" style={{ width: `${g.progress}%` }} />
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--primary)', marginTop: 4 }}>{g.progress}% complete</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Profile card */}
            {user && (
                <div className="card" style={{ marginTop: 20 }}>
                    <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>My Profile</h2>
                    <div className="card-grid grid-4">
                        {[
                            { label: 'Age', value: user.age ? `${user.age} yrs` : '—' },
                            { label: 'Weight', value: user.weight ? `${user.weight} kg` : '—' },
                            { label: 'Height', value: user.height ? `${user.height} cm` : '—' },
                            { label: 'Goal', value: user.fitness_goal || '—' },
                        ].map(p => (
                            <div key={p.label} style={{ textAlign: 'center', padding: '16px', background: 'var(--bg2)', borderRadius: 12, border: '1px solid var(--border)' }}>
                                <div style={{ fontSize: 18, fontWeight: 800 }}>{p.value}</div>
                                <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>{p.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
