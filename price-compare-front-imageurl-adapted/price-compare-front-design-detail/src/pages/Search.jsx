import { useEffect, useState } from 'react'
import { api } from '../services/api.js'
import { getToken } from '../services/auth.js'
import { Link } from 'react-router-dom'
import placeholder from '../assets/placeholder.svg'

function ProductCard({ product }) {
  return (
    <div className="bg-white rounded-xl shadow-xs border border-gray-100 overflow-hidden transition-all hover:shadow-md hover:-translate-y-0.5">
      {/* Image (adaptative, sans rognage) */}
      <div className="w-full bg-white aspect-4-3">
        <img
          src={product.image_url || placeholder}
          alt={product.name}
          className="w-full h-full object-contain p-2"
          onError={(e)=>{ e.currentTarget.src = placeholder }}
        />
      </div>

      <div className="p-5 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 leading-tight line-clamp-2">{product.name}</h3>
            <div className="mt-2 space-y-1">
              {product.brand && (
                <p className="text-sm text-gray-600 flex items-center">
                  <svg className="w-4 h-4 mr-1.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span>Marque : <span className="font-medium text-gray-700">{product.brand}</span></span>
                </p>
              )}
              {product.gtin && <p className="text-xs text-gray-500">GTIN : {product.gtin}</p>}
            </div>
          </div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gradient-to-br from-blue-50 to-blue-100 text-blue-700 border border-blue-100">
            {product.offers?.length || 0} offre{product.offers?.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <div className="px-5 pb-4">
        {product.offers?.length ? (
          <div className="space-y-2.5">
            {product.offers.map(off => (
              <div key={off.id} className="group flex items-center justify-between p-3 bg-white rounded-lg border border-gray-150 hover:border-blue-200 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-blue-400 mr-2 flex-shrink-0"></div>
                    <p className="font-medium text-gray-900 truncate">
                      {off.store.name}
                      {off.store.city && <span className="text-gray-600 font-normal"> • {off.store.city}</span>}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500 mt-1.5 flex items-center">
                    <svg className="w-3 h-3 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    MAJ: {new Date(off.updated_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <div className="ml-4 text-right">
                  <p className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {Number(off.price).toLocaleString('fr-FR')} 
                    <span className="text-gray-500 text-sm font-normal ml-1">{off.currency}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-4 bg-gray-50 rounded-lg">
            <svg className="mx-auto h-8 w-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="mt-1 text-gray-500 text-sm">Aucune offre disponible</p>
          </div>
        )}

        {/* Bouton Détails */}
        <div className="pt-4">
          <Link to={`/product/${product.id}`} state={{ product }} className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors">
            Voir détails
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function Search() {
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    const token = getToken()
    if (token) {
      // headers déjà gérés au démarrage via setAuthToken
    }
  }, [])

  const onSearch = async (e) => {
    e?.preventDefault()
    if (!q.trim()) return
    setLoading(true); setError('')
    try {
      const { data } = await api.get('/api/search/', { params: { q } })
      setResults(data.results || [])
    } catch (err) {
      setError(err.response?.data?.detail || 'Erreur lors de la recherche')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center justify-center bg-blue-50 rounded-full px-4 py-2 mb-6 border border-blue-100">
          <span className="text-sm font-medium text-blue-700">Comparateur de prix</span>
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4 leading-tight">
          Trouvez les <span className="bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">meilleurs prix</span> près de chez vous
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Economisez sur vos achats en comparant les offres des commerçants locaux
        </p>
      </div>

      {/* Search Area */}
      <div className="max-w-3xl mx-auto mb-16">
        <form onSubmit={onSearch} className="relative">
          <div className="relative shadow-sm rounded-xl overflow-hidden">
            <input
              className="block w-full px-6 py-4 text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent rounded-xl border-0"
              placeholder="Rechercher un produit"
              value={q}
              onChange={e => setQ(e.target.value)}
              type="search"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-2">
              <button
                className={`p-2 rounded-lg ${loading ? 'text-blue-300' : 'text-blue-500 hover:text-blue-600'}`}
                type="submit"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>
          </div>
          <button
            className={`mt-4 w-full py-3.5 px-6 font-medium text-white rounded-xl shadow-sm ${loading ? 'bg-blue-400' : 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600'} transition-all`}
            disabled={loading}
            type="submit"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Recherche en cours...
              </span>
            ) : 'Lancer la recherche'}
          </button>
        </form>
      </div>

      {/* Results */}
      {error && (
        <div className="max-w-3xl mx-auto mb-8 p-4 bg-red-50 rounded-xl border-l-4 border-red-500 flex items-start">
          <svg className="w-5 h-5 text-red-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {results.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center bg-gray-100 rounded-full p-4 mb-4">
            <svg className="h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900">Aucun résultat trouvé</h3>
          <p className="mt-1 text-gray-500 max-w-md mx-auto">
            Essayez avec des termes plus génériques ou vérifiez l'orthographe de votre recherche
          </p>
        </div>
      )}
    </div>
  )
}
