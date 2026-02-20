import { useState, useEffect } from 'react'
import { goals as goalsAPI } from '../api'

const GOAL_TYPES = [
    { value: 'weight', label: 'Target Weight', icon: '⚖️', unit: 'kg' },
    { value: 'distance', label: 'Distance Goal', icon: '📍', unit: 'km' },
    { value: 'calories', label: 'Calories Goal', icon: '🔥', unit: 'kcal' },
    { value: 'duration', label: 'Active Minutes', icon: '⏱️', unit: 'min' },
    { value: 'steps', label: 'Daily Steps', icon: '👟', unit: 'steps' },
]

export default function Goals() {
    const [list, setList] = useState([])
    const [showModal, setShowModal] = useState(false)
    const [toast, setToast] = useState('')
    const [updating, setUpdating] = useState(null)
    const [form, setForm] = useState({ title: '', type: 'weight', target_value: '', current_value: '', unit: 'kg', deadline: '' })

    const load = () =>
        goalsAPI
            .list()
            .then(r => setList(Array.isArray(r.data) ? r.data : []))
            .catch(() => {
                setList([])
                showToast('❌ Failed to load goals')
            })
    useEffect(() => {
        load()
    }, [])

    const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 3000) }
    const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

    const onTypeChange = e => {
        const t = GOAL_TYPES.find(g => g.value === e.target.value)
        setForm(f => ({ ...f, type: e.target.value, unit: t?.unit || '' }))
    }

    const submit = async e => {
        e.preventDefault()
        try {
            await goalsAPI.create({ ...form, target_value: +form.target_value, current_value: +form.current_value })
            setShowModal(false)
            setForm({ title: '', type: 'weight', target_value: '', current_value: '', unit: 'kg', deadline: '' })
            load()
            showToast('✅ Goal created!')
        } catch { showToast('❌ Failed to create goal') }
    }

    const updateProgress = async (id, val) => {
        try {
            await goalsAPI.update(id, { current_value: +val })
            load()
            setUpdating(null)
            showToast('✅ Progress updated!')
        } catch { showToast('❌ Update failed') }
    }

    const del = async id => {
        await goalsAPI.delete(id)
        load()
        showToast('🗑️ Goal deleted')
    }

    const safeList = Array.isArray(list) ? list : []
    const activeGoals = safeList.filter(g => !g.completed)
    const completedGoals = safeList.filter(g => g.completed)

    const formatDeadline = value => {
        if (!value) return ''
        const d = new Date(value)
        return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString()
    }

    return (
        <div>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1>Goal Setting 🎯</h1>
                    <p>Set, track, and achieve your fitness goals</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Goal</button>
            </div>

            {/* Summary stats */}
            <div className="card-grid grid-3" style={{ marginBottom: 28 }}>
                {[
                    { icon: '🎯', label: 'Active Goals', value: activeGoals.length, bg: 'bg-purple' },
                    { icon: '✅', label: 'Completed', value: completedGoals.length, bg: 'bg-green' },
                    {
                        icon: '📈',
                        label: 'Avg Progress',
                        value: safeList.length
                            ? `${Math.round(safeList.reduce((a, g) => a + (g.progress || 0), 0) / safeList.length)}%`
                            : '—',
                        bg: 'bg-blue'
                    },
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

            {/* Active Goals */}
            <div className="card" style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Active Goals</h2>
                {activeGoals.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">🎯</div>
                        <h3>No active goals</h3>
                        <p>Set a fitness goal to start tracking your progress</p>
                        <button className="btn btn-primary" onClick={() => setShowModal(true)}>Set First Goal</button>
                    </div>
                ) : activeGoals.map(g => {
                    const typeInfo = GOAL_TYPES.find(t => t.value === g.type)
                    return (
                        <div key={g.id} style={{ padding: 20, background: 'var(--bg2)', borderRadius: 14, border: '1px solid var(--border)', marginBottom: 14 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <span style={{ fontSize: 24 }}>{typeInfo?.icon || '🎯'}</span>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: 16 }}>{g.title}</div>
                                        {g.deadline && (
                                            <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>
                                                Deadline: {formatDeadline(g.deadline)}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                    <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--primary)' }}>{g.progress}%</span>
                                    <button className="btn btn-danger btn-sm" onClick={() => del(g.id)}>🗑️</button>
                                </div>
                            </div>

                            <div className="progress-bar" style={{ marginBottom: 8 }}>
                                <div className="progress-fill" style={{ width: `${g.progress}%` }} />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                                <span style={{ fontSize: 13, color: 'var(--text2)' }}>{g.current_value} / {g.target_value} {g.unit}</span>
                                {updating === g.id ? (
                                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                        <input
                                            type="number"
                                            className="form-input"
                                            defaultValue={g.current_value}
                                            style={{ width: 100, padding: '6px 10px' }}
                                            id={`upd-${g.id}`}
                                        />
                                        <button className="btn btn-primary btn-sm" onClick={() => updateProgress(g.id, document.getElementById(`upd-${g.id}`).value)}>Save</button>
                                        <button className="btn btn-secondary btn-sm" onClick={() => setUpdating(null)}>Cancel</button>
                                    </div>
                                ) : (
                                    <button className="btn btn-secondary btn-sm" onClick={() => setUpdating(g.id)}>📊 Update Progress</button>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Completed Goals */}
            {completedGoals.length > 0 && (
                <div className="card">
                    <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>✅ Completed Goals</h2>
                    {completedGoals.map(g => (
                        <div key={g.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px', background: 'rgba(67,233,123,0.08)', borderRadius: 12, border: '1px solid rgba(67,233,123,0.2)', marginBottom: 10 }}>
                            <span style={{ fontSize: 28 }}>🏆</span>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700 }}>{g.title}</div>
                                <div style={{ fontSize: 12, color: 'var(--accent)' }}>Goal achieved: {g.target_value} {g.unit}</div>
                            </div>
                            <span className="badge badge-green">Completed</span>
                            <button className="btn btn-danger btn-sm" onClick={() => del(g.id)}>🗑️</button>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal">
                        <div className="modal-header">
                            <h3>Set New Goal</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={submit}>
                            <div className="form-group">
                                <label className="form-label">Goal Type</label>
                                <select className="form-select" value={form.type} onChange={onTypeChange}>
                                    {GOAL_TYPES.map(t => <option key={t.value} value={t.value}>{t.icon} {t.label}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Goal Title *</label>
                                <input className="form-input" placeholder="e.g. Run 5km by March" value={form.title} onChange={set('title')} required />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Target Value *</label>
                                    <input className="form-input" type="number" step="0.1" placeholder="75" value={form.target_value} onChange={set('target_value')} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Current Value</label>
                                    <input className="form-input" type="number" step="0.1" placeholder="80" value={form.current_value} onChange={set('current_value')} />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Unit</label>
                                    <input className="form-input" placeholder="kg" value={form.unit} onChange={set('unit')} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Deadline</label>
                                    <input className="form-input" type="date" value={form.deadline} onChange={set('deadline')} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: 12 }}>
                                <button className="btn btn-secondary" type="button" onClick={() => setShowModal(false)}>Cancel</button>
                                <button className="btn btn-primary" type="submit" style={{ flex: 1, justifyContent: 'center' }}>🎯 Set Goal</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {toast && <div className="toast">{toast}</div>}
        </div>
    )
}
