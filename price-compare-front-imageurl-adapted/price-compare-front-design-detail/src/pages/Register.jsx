import { useState } from 'react'
import { registerUser } from '../services/auth.js'
import { useNavigate, useLocation, Link } from 'react-router-dom'

export default function Register(){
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
      await registerUser(username, password)
      navigate(from, { replace: true })
    }catch(err){
      setError(err.response?.data?.detail || 'Inscription échouée')
    }finally{
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto mt-10 bg-white rounded-2xl shadow-soft border border-gray-100 p-6">
      <h1 className="text-2xl font-semibold text-gray-900 mb-2">Inscription</h1>
      <p className="text-gray-600 mb-6">Crée un compte pour commencer à comparer.</p>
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
        <button disabled={loading} className="btn-primary w-full">{loading ? 'Création...' : 'Créer mon compte'}</button>
      </form>
      <p className="text-sm text-gray-600 mt-4">Déjà inscrit ? <Link to="/login" className="text-blue-600 hover:underline">Se connecter</Link></p>
    </div>
  )
}
