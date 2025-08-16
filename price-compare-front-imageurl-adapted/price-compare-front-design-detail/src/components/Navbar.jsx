import { Link, useNavigate } from 'react-router-dom'
import { getToken, clearToken } from '../services/auth.js'

export default function Navbar(){
  const navigate = useNavigate()
  const token = getToken()
  const logout = () => { clearToken(); navigate('/login') }
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="inline-block w-7 h-7 rounded-lg bg-blue-600"></span>
          <span className="font-semibold text-gray-900">PriceCompare</span>
        </Link>
        <nav className="ml-auto flex items-center gap-2">
          <Link to="/search" className="btn btn-outline">Comparer</Link>
          {!token ? (<>
              <Link to="/login" className="btn btn-primary">Connexion</Link>
              <Link to="/register" className="btn btn-outline">Inscription</Link>
            </>) : (
            <button onClick={logout} className="btn btn-outline">Déconnexion</button>
          )}
        </nav>
      </div>
    </header>
  )
}
