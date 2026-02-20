import { useState, useEffect } from 'react'
import { workouts as workoutsAPI } from '../api'

const LEVEL_BADGE = { Beginner: 'badge-green', Intermediate: 'badge-orange', Advanced: 'badge-red' }

export default function Workouts() {
    const [predefined, setPredefined] = useState([])
    const [mine, setMine] = useState([])
    const [tab, setTab] = useState('predefined')
    const [showModal, setShowModal] = useState(false)
    const [expandedId, setExpandedId] = useState(null)
    const [toast, setToast] = useState('')
    const [form, setForm] = useState({ name: '', description: '', level: 'Beginner', duration_weeks: 4 })

    const load = () => {
        workoutsAPI.predefined().then(r => setPredefined(r.data))
        workoutsAPI.mine().then(r => setMine(r.data))
    }
    useEffect(load, [])

    const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 3000) }
    const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

    const submit = async e => {
        e.preventDefault()
        try {
            await workoutsAPI.create({ ...form, duration_weeks: +form.duration_weeks, exercises: '[]' })
            setShowModal(false)
            setForm({ name: '', description: '', level: 'Beginner', duration_weeks: 4 })
            load()
            showToast('✅ Workout plan created!')
        } catch { showToast('❌ Failed to create') }
    }

    const del = async id => {
        await workoutsAPI.delete(id)
        load()
        showToast('🗑️ Plan deleted')
    }

    const plans = tab === 'predefined' ? predefined : mine

    return (
        <div>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1>Workout Plans 💪</h1>
                    <p>Browse predefined plans or create your own</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Create Plan</button>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, background: 'var(--bg2)', borderRadius: 10, padding: 4, marginBottom: 24, width: 'fit-content' }}>
                {['predefined', 'mine'].map(t => (
                    <button key={t} className={`btn ${tab === t ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab(t)}>
                        {t === 'predefined' ? '📚 Predefined Plans' : '✏️ My Plans'}
                    </button>
                ))}
            </div>

            {/* Plan cards */}
            <div className="card-grid grid-2">
                {plans.length === 0 ? (
                    <div className="card" style={{ gridColumn: '1/-1' }}>
                        <div className="empty-state">
                            <div className="empty-icon">💪</div>
                            <h3>{tab === 'mine' ? 'No custom plans yet' : 'Loading plans...'}</h3>
                            {tab === 'mine' && <><p>Create a personalized workout plan</p><button className="btn btn-primary" onClick={() => setShowModal(true)}>Create Plan</button></>}
                        </div>
                    </div>
                ) : plans.map(p => (
                    <div key={p.id} className="card" style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(108,99,255,0.25)' }}
                        onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                            <div>
                                <h3 style={{ fontWeight: 700, fontSize: 17, marginBottom: 6 }}>{p.name}</h3>
                                <span className={`badge ${LEVEL_BADGE[p.level] || 'badge-purple'}`}>{p.level}</span>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary)' }}>{p.duration_weeks}</div>
                                <div style={{ fontSize: 11, color: 'var(--text2)' }}>weeks</div>
                            </div>
                        </div>
                        <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 12, lineHeight: 1.5 }}>{p.description}</p>

                        <button className="btn btn-secondary btn-sm" onClick={() => setExpandedId(expandedId === p.id ? null : p.id)} style={{ marginBottom: 8, width: '100%', justifyContent: 'center' }}>
                            {expandedId === p.id ? '▲ Hide Exercises' : '▼ View Exercises'}
                        </button>

                        {expandedId === p.id && p.exercises?.length > 0 && (
                            <div style={{ marginTop: 8 }}>
                                {p.exercises.map((ex, i) => (
                                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg2)', borderRadius: 8, marginBottom: 6, fontSize: 13 }}>
                                        <span style={{ fontWeight: 600 }}>{ex.name}</span>
                                        <span style={{ color: 'var(--text2)' }}>{ex.sets} sets × {ex.reps || ex.duration}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {!p.is_predefined && (
                            <button className="btn btn-danger btn-sm" onClick={() => del(p.id)} style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>🗑️ Delete</button>
                        )}
                    </div>
                ))}
            </div>

            {/* Create Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal">
                        <div className="modal-header">
                            <h3>Create Workout Plan</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={submit}>
                            <div className="form-group">
                                <label className="form-label">Plan Name *</label>
                                <input className="form-input" placeholder="My Custom Plan" value={form.name} onChange={set('name')} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea className="form-textarea" placeholder="Describe your plan..." value={form.description} onChange={set('description')} />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Fitness Level</label>
                                    <select className="form-select" value={form.level} onChange={set('level')}>
                                        <option>Beginner</option>
                                        <option>Intermediate</option>
                                        <option>Advanced</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Duration (weeks)</label>
                                    <input className="form-input" type="number" min="1" max="52" value={form.duration_weeks} onChange={set('duration_weeks')} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: 12 }}>
                                <button className="btn btn-secondary" type="button" onClick={() => setShowModal(false)}>Cancel</button>
                                <button className="btn btn-primary" type="submit" style={{ flex: 1, justifyContent: 'center' }}>✅ Create Plan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {toast && <div className="toast">{toast}</div>}
        </div>
    )
}
