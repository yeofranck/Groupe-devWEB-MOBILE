import { api, setAuthToken } from './api.js'
export function getToken(){ return localStorage.getItem('token') }
export function clearToken(){ setAuthToken(null) }
export async function login(username, password){
  const { data } = await api.post('/api/token/', { username, password }); setAuthToken(data.token); return data
}
export async function registerUser(username, password){
  const { data } = await api.post('/api/register/', { username, password }); setAuthToken(data.token); return data
}
