import { useState } from 'react'
import { login } from '../services/auth.js'
import { useNavigate, useLocation, Link } from 'react-router-dom'

export default function Login(){
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/search'

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try{
      await login(username, password)
      navigate(from, { replace: true })
    }catch(err){
      setError(err.response?.data?.detail || 'Connexion échouée')
    }finally{
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto mt-10 bg-white rounded-2xl shadow-soft border border-gray-100 p-6">
      <h1 className="text-2xl font-semibold text-gray-900 mb-2">Connexion</h1>
      <p className="text-gray-600 mb-6">Connecte-toi pour comparer les prix.</p>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label">Nom d'utilisateur</label>
          <input className="input" value={username} onChange={e=>setUsername(e.target.value)} placeholder="alice" required />
        </div>
        <div>
          <label className="label">Mot de passe</label>
          <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
        </div>
        {error && <div className="text-red-600 text-sm">{error}</div>}
        <button disabled={loading} className="btn-primary w-full">{loading ? 'Connexion...' : 'Se connecter'}</button>
      </form>
      <p className="text-sm text-gray-600 mt-4">Pas encore de compte ? <Link to="/register" className="text-blue-600 hover:underline">Créer un compte</Link></p>
    </div>
  )
}
