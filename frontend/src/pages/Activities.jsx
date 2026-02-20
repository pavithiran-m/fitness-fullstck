import { useState, useEffect } from 'react'
import { activities as actAPI } from '../api'

const ACTIVITY_TYPES = ['running', 'walking', 'cycling', 'swimming', 'gym', 'yoga', 'hiking', 'dancing', 'other']
const ICONS = { running: '🏃', walking: '🚶', cycling: '🚴', swimming: '🏊', gym: '💪', yoga: '🧘', hiking: '🥾', dancing: '💃', other: '⚡' }
const BG_MAP = { running: 'bg-orange', walking: 'bg-green', cycling: 'bg-blue', swimming: 'bg-blue', gym: 'bg-purple', yoga: 'bg-pink', hiking: 'bg-green', dancing: 'bg-pink', other: 'bg-purple' }

export default function Activities() {
    const [list, setList] = useState([])
    const [stats, setStats] = useState(null)
    const [showModal, setShowModal] = useState(false)
    const [toast, setToast] = useState('')
    const [form, setForm] = useState({ type: 'running', duration: '', distance: '', calories: '', heart_rate: '', notes: '', date: new Date().toISOString().slice(0, 10) })

    const load = () => {
        actAPI.list().then(r => setList(r.data))
        actAPI.stats().then(r => setStats(r.data))
    }
    useEffect(load, [])

    const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

    const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 3000) }

    const submit = async e => {
        e.preventDefault()
        try {
            await actAPI.create({ ...form, duration: +form.duration, distance: +form.distance || undefined, calories: +form.calories || undefined, heart_rate: +form.heart_rate || undefined })
            setShowModal(false)
            setForm({ type: 'running', duration: '', distance: '', calories: '', heart_rate: '', notes: '', date: new Date().toISOString().slice(0, 10) })
            load()
            showToast('✅ Activity logged successfully!')
        } catch { showToast('❌ Failed to log activity') }
    }

    const del = async id => {
        await actAPI.delete(id)
        load()
        showToast('🗑️ Activity deleted')
    }

    return (
        <div>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1>Activity Tracker 🏃</h1>
                    <p>Log and track your fitness activities</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Log Activity</button>
            </div>

            {/* Stats */}
            <div className="card-grid grid-4" style={{ marginBottom: 28 }}>
                {[
                    { icon: '📊', label: 'Total Activities', value: stats?.total_activities ?? '—', bg: 'bg-purple' },
                    { icon: '🔥', label: 'Calories Burned', value: stats ? `${stats.total_calories} kcal` : '—', bg: 'bg-orange' },
                    { icon: '📍', label: 'Total Distance', value: stats ? `${stats.total_distance} km` : '—', bg: 'bg-green' },
                    { icon: '⏱️', label: 'Active Time', value: stats ? `${Math.round(stats.total_duration / 60)}h ${Math.round(stats.total_duration % 60)}m` : '—', bg: 'bg-blue' },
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

            {/* List */}
            <div className="card">
                <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>All Activities</h2>
                {list.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">🏃</div>
                        <h3>No activities yet</h3>
                        <p>Start logging your workouts to track your progress</p>
                        <button className="btn btn-primary" onClick={() => setShowModal(true)}>Log First Activity</button>
                    </div>
                ) : list.map(a => (
                    <div key={a.id} className="activity-item">
                        <div className={`activity-icon ${BG_MAP[a.type] || 'bg-purple'}`}>{ICONS[a.type] || '⚡'}</div>
                        <div className="activity-info">
                            <div className="activity-type">{a.type}</div>
                            <div className="activity-meta">{new Date(a.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} {a.notes && `• ${a.notes}`}</div>
                        </div>
                        <div className="activity-stats">
                            {a.duration && <div className="activity-stat"><div className="val">{a.duration}</div><div className="lbl">min</div></div>}
                            {a.distance && <div className="activity-stat"><div className="val">{a.distance}</div><div className="lbl">km</div></div>}
                            {a.calories && <div className="activity-stat"><div className="val">{a.calories}</div><div className="lbl">kcal</div></div>}
                            {a.heart_rate && <div className="activity-stat"><div className="val">{a.heart_rate}</div><div className="lbl">bpm</div></div>}
                        </div>
                        <button className="btn btn-danger btn-sm" onClick={() => del(a.id)} style={{ marginLeft: 8 }}>🗑️</button>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal">
                        <div className="modal-header">
                            <h3>Log New Activity</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={submit}>
                            <div className="form-group">
                                <label className="form-label">Activity Type</label>
                                <select className="form-select" value={form.type} onChange={set('type')}>
                                    {ACTIVITY_TYPES.map(t => <option key={t} value={t}>{ICONS[t]} {t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                                </select>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Duration (min) *</label>
                                    <input className="form-input" type="number" placeholder="30" value={form.duration} onChange={set('duration')} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Distance (km)</label>
                                    <input className="form-input" type="number" step="0.1" placeholder="5.0" value={form.distance} onChange={set('distance')} />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Calories (auto-calc)</label>
                                    <input className="form-input" type="number" placeholder="Auto" value={form.calories} onChange={set('calories')} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Heart Rate (bpm)</label>
                                    <input className="form-input" type="number" placeholder="140" value={form.heart_rate} onChange={set('heart_rate')} />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Date</label>
                                    <input className="form-input" type="date" value={form.date} onChange={set('date')} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Notes</label>
                                    <input className="form-input" placeholder="Morning jog..." value={form.notes} onChange={set('notes')} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: 12 }}>
                                <button className="btn btn-secondary" type="button" onClick={() => setShowModal(false)}>Cancel</button>
                                <button className="btn btn-primary" type="submit" style={{ flex: 1, justifyContent: 'center' }}>✅ Log Activity</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {toast && <div className="toast">{toast}</div>}
        </div>
    )
}
