import axios from 'axios'

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' })

API.interceptors.request.use(cfg => {
    const token = localStorage.getItem('token')
    if (token) cfg.headers.Authorization = `Bearer ${token}`
    return cfg
})

export const auth = {
    register: d => API.post('/auth/register', d),
    login: d => API.post('/auth/login', d),
    profile: () => API.get('/auth/profile'),
    updateProfile: d => API.put('/auth/profile', d),
}

export const activities = {
    list: () => API.get('/activities/'),
    create: d => API.post('/activities/', d),
    delete: id => API.delete(`/activities/${id}`),
    stats: () => API.get('/activities/stats'),
}

export const workouts = {
    predefined: () => API.get('/workouts/predefined'),
    mine: () => API.get('/workouts/my'),
    create: d => API.post('/workouts/', d),
    delete: id => API.delete(`/workouts/${id}`),
}

export const goals = {
    list: () => API.get('/goals/'),
    create: d => API.post('/goals/', d),
    update: (id, d) => API.put(`/goals/${id}`, d),
    delete: id => API.delete(`/goals/${id}`),
}

export const social = {
    search: q => API.get(`/social/users/search?q=${q}`),
    friends: () => API.get('/social/friends'),
    addFriend: id => API.post('/social/friends/request', { friend_id: id }),
    leaderboard: () => API.get('/social/leaderboard'),
    feed: () => API.get('/social/feed'),
}

export default API
