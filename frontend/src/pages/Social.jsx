import { useState, useEffect } from 'react'
import { social as socialAPI } from '../api'
import { useAuth } from '../App'

export default function Social() {
    const { user } = useAuth()
    const [tab, setTab] = useState('feed')
    const [feed, setFeed] = useState([])
    const [friends, setFriends] = useState([])
    const [leaderboard, setLeaderboard] = useState([])
    const [searchQ, setSearchQ] = useState('')
    const [searchResults, setSearchResults] = useState([])
    const [toast, setToast] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        socialAPI.feed().then(r => setFeed(r.data))
        socialAPI.friends().then(r => setFriends(r.data))
        socialAPI.leaderboard().then(r => setLeaderboard(r.data))
    }, [])

    const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 3000) }

    const search = async () => {
        if (!searchQ.trim()) return
        setLoading(true)
        try {
            const r = await socialAPI.search(searchQ)
            setSearchResults(r.data)
        } finally { setLoading(false) }
    }

    const addFriend = async id => {
        try {
            await socialAPI.addFriend(id)
            showToast('✅ Friend added!')
            socialAPI.friends().then(r => setFriends(r.data))
            setSearchResults([])
            setSearchQ('')
        } catch (e) { showToast(e.response?.data?.error || '❌ Could not add friend') }
    }

    const ICONS = { running: '🏃', walking: '🚶', cycling: '🚴', swimming: '🏊', gym: '💪', yoga: '🧘', hiking: '🥾', dancing: '💃', other: '⚡' }

    const rankEmoji = rank => rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`
    const rankClass = rank => rank === 1 ? 'gold' : rank === 2 ? 'silver' : rank === 3 ? 'bronze' : ''

    return (
        <div>
            <div className="page-header"><h1>Social Hub 👥</h1><p>Connect with friends and compete on the leaderboard</p></div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, background: 'var(--bg2)', borderRadius: 10, padding: 4, marginBottom: 24, width: 'fit-content', flexWrap: 'wrap' }}>
                {[['feed', '📰 Activity Feed'], ['friends', '👥 Friends'], ['leaderboard', '🏆 Leaderboard'], ['search', '🔍 Find Friends']].map(([t, label]) => (
                    <button key={t} className={`btn ${tab === t ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab(t)}>{label}</button>
                ))}
            </div>

            {/* Activity Feed */}
            {tab === 'feed' && (
                <div className="card">
                    <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Recent Activity Feed</h2>
                    {feed.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">📰</div>
                            <h3>No activity yet</h3>
                            <p>Add friends or log activities to see your feed</p>
                        </div>
                    ) : feed.map(a => (
                        <div key={a.id} className="activity-item">
                            <div style={{ width: 44, height: 44, borderRadius: 50, background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                                {a.avatar}
                            </div>
                            <div className="activity-info">
                                <div style={{ fontWeight: 700 }}>
                                    {a.is_me ? <span style={{ color: 'var(--primary)' }}>You</span> : a.username}
                                    <span style={{ color: 'var(--text2)', fontWeight: 400 }}> logged a </span>
                                    <span style={{ textTransform: 'capitalize' }}>{a.type}</span>
                                    <span> {ICONS[a.type] || '⚡'}</span>
                                </div>
                                <div className="activity-meta">{new Date(a.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                            </div>
                            <div className="activity-stats">
                                {a.duration && <div className="activity-stat"><div className="val">{a.duration}m</div><div className="lbl">Time</div></div>}
                                {a.distance && <div className="activity-stat"><div className="val">{a.distance}km</div><div className="lbl">Dist</div></div>}
                                {a.calories && <div className="activity-stat"><div className="val">{a.calories}</div><div className="lbl">kcal</div></div>}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Friends */}
            {tab === 'friends' && (
                <div className="card">
                    <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>My Friends ({friends.length})</h2>
                    {friends.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">👥</div>
                            <h3>No friends yet</h3>
                            <p>Search for friends to connect and see their activities</p>
                            <button className="btn btn-primary" onClick={() => setTab('search')}>Find Friends</button>
                        </div>
                    ) : friends.map(f => (
                        <div key={f.id} className="leader-item">
                            <div style={{ width: 44, height: 44, borderRadius: 50, background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
                                {f.avatar}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700, fontSize: 15 }}>{f.username}</div>
                                <div style={{ fontSize: 12, color: 'var(--text2)' }}>{f.activity_count} activities logged</div>
                            </div>
                            <span className="badge badge-green">Friend</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Leaderboard */}
            {tab === 'leaderboard' && (
                <div className="card">
                    <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>🏆 Leaderboard</h2>
                    <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 16 }}>Ranked by total calories burned</p>
                    {leaderboard.map(u => (
                        <div key={u.id} className="leader-item" style={{ background: u.id === user?.id ? 'rgba(108,99,255,0.1)' : 'var(--bg2)', border: u.id === user?.id ? '1px solid rgba(108,99,255,0.3)' : '1px solid var(--border)' }}>
                            <div className={`leader-rank ${rankClass(u.rank)}`}>{rankEmoji(u.rank)}</div>
                            <div style={{ width: 40, height: 40, borderRadius: 50, background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
                                {u.avatar}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700 }}>{u.username} {u.id === user?.id && <span style={{ color: 'var(--primary)', fontSize: 11 }}>(You)</span>}</div>
                                <div style={{ fontSize: 12, color: 'var(--text2)' }}>{u.total_activities} activities • {u.total_distance} km</div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontWeight: 800, fontSize: 17, color: 'var(--secondary)' }}>{u.total_calories}</div>
                                <div style={{ fontSize: 11, color: 'var(--text2)' }}>kcal</div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Find Friends */}
            {tab === 'search' && (
                <div className="card">
                    <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Find Friends</h2>
                    <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
                        <input className="form-input" placeholder="Search by username..." value={searchQ}
                            onChange={e => setSearchQ(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && search()}
                            style={{ flex: 1 }} />
                        <button className="btn btn-primary" onClick={search} disabled={loading}>{loading ? '...' : '🔍 Search'}</button>
                    </div>
                    {searchResults.length === 0 && searchQ && !loading && (
                        <div className="empty-state" style={{ padding: 24 }}>
                            <div className="empty-icon">🔍</div>
                            <p>No users found for "{searchQ}"</p>
                        </div>
                    )}
                    {searchResults.map(u => (
                        <div key={u.id} className="leader-item">
                            <div style={{ width: 44, height: 44, borderRadius: 50, background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{u.avatar}</div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700, fontSize: 15 }}>{u.username}</div>
                            </div>
                            <button className="btn btn-primary btn-sm" onClick={() => addFriend(u.id)}>+ Add Friend</button>
                        </div>
                    ))}
                </div>
            )}

            {toast && <div className="toast">{toast}</div>}
        </div>
    )
}
