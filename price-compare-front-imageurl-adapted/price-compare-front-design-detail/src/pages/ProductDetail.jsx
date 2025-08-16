import { useEffect, useMemo, useState } from 'react'
import { useParams, Link, useLocation } from 'react-router-dom'
import { api } from '../services/api.js'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'

const storeIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

function FitToMarkers({ positions, fallback }){
  const map = useMap()
  useEffect(() => {
    if(positions.length){
      const bounds = L.latLngBounds(positions.map(p => [p.lat, p.lon]))
      map.fitBounds(bounds, { padding: [40, 40] })
    }else{
      map.setView(fallback, 12)
    }
  }, [positions, fallback, map])
  return null
}

export default function ProductDetail(){
  const { id } = useParams()

  const location = useLocation();
  const productFromState = location.state?.product || null;

  const [offers, setOffers] = useState([])
  const [historyOffers, setHistoryOffers] = useState([])
  const [productHeader, setProductHeader] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    setLoading(true); setError('')
    Promise.all([
      api.get('/api/offers/', { params: { product_id: id } }),
      api.get('/api/history/', { params: { product_id: id } }),
    ]).then(([offersRes, histRes]) => {
      if(!mounted) return
      setOffers(offersRes.data.offers || [])
      setHistoryOffers(histRes.data.offers || [])
      const header = productFromState || null
      setProductHeader(header)
    }).catch(e => {
      setError(e?.response?.data?.detail || 'Erreur lors du chargement')
    }).finally(() => setLoading(false))
    return () => { mounted = false }
  }, [id])

  // Build chart data: one row per date, one series per store
  const chartData = useMemo(() => {
    const mapByDate = {}
    historyOffers.forEach(off => {
      const storeName = off.store?.name || `Magasin ${off.store?.id}`
      ;(off.history || []).forEach(h => {
        const d = new Date(h.created_at)
        const key = d.toISOString().slice(0,10) // YYYY-MM-DD
        if(!mapByDate[key]) mapByDate[key] = { date: key }
        mapByDate[key][storeName] = Number(h.price)
      })
    })
    return Object.values(mapByDate).sort((a,b) => a.date.localeCompare(b.date))
  }, [historyOffers])

  const storePositions = useMemo(() => {
    return offers
      .map(o => ({
        id: o.store?.id,
        name: o.store?.name,
        city: o.store?.city,
        lat: o.store?.lat,
        lon: o.store?.lon,
        price: Number(o.price),
        currency: o.currency
      }))
      .filter(s => typeof s.lat === 'number' && typeof s.lon === 'number')
  }, [offers])

  const fallbackCenter = [5.35, -4.02]
  const lineKeys = Array.from(new Set(historyOffers.map(o => o.store?.name).filter(Boolean)))

  if(loading) return <div className="text-gray-600">Chargement...</div>
  if(error) return <div className="text-red-600">{error}</div>

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-6 flex items-start gap-4">
        {productHeader?.image_url_url && (
          <div className="w-40 aspect-4-3 bg-white">
            <img src={productHeader.image_url} alt={productHeader.name} className="w-full h-full object-contain p-2" />
          </div>
        )}
        <div className="flex-1">
          <h1 className="text-2xl font-semibold text-gray-900">{productHeader?.name || 'Détails du produit'}</h1>
          {productHeader?.brand && <p className="text-gray-600">Marque : {productHeader.brand}</p>}
          {productHeader?.gtin && <p className="text-xs text-gray-500">GTIN : {productHeader.gtin}</p>}
          <div className="mt-3">
            <Link to="/search" className="btn btn-outline">← Retour</Link>
          </div>
        </div>
      </div>

      {/* Prices list */}
      <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Prix par magasin</h2>
        <div className="space-y-2">
          {offers.map(off => (
            <div key={off.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-xl">
              <div>
                <p className="font-medium text-gray-900">
                  {off.store.name} {off.store.city && <span className="text-gray-600">({off.store.city})</span>}
                </p>
                <p className="text-xs text-gray-500">MAJ: {new Date(off.updated_at).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-semibold text-gray-900">
                  {Number(off.price).toLocaleString()} <span className="text-gray-500 text-sm">{off.currency}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* History chart (always fully visible) */}
      <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Historique des prix</h2>
        {chartData.length ? (
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 24, left: 8, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  allowDuplicatedCategory={false}
                  interval="preserveStartEnd"
                  minTickGap={12}
                  tick={{ fontSize: 11 }}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                {lineKeys.map((k) => (
                  <Line key={k} type="monotone" dataKey={k} dot={{ r: 2 }} activeDot={{ r: 5 }} strokeWidth={2} connectNulls />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : <p className="text-gray-500">Pas encore d’historique pour ce produit.</p>}
      </div>

      {/* Map (auto fit on store.lat/lon) */}
      <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Localisation des magasins</h2>
        <div className="h-96 overflow-hidden rounded-xl">
          <MapContainer center={fallbackCenter} zoom={12} style={{ height: '100%', width: '100%' }}>
            <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <FitToMarkers positions={offers
              .map(o => ({ lat: o.store?.lat, lon: o.store?.lon }))
              .filter(s => typeof s.lat === 'number' && typeof s.lon === 'number')
            } fallback={fallbackCenter} />
            {offers.map(o => {
              const s = o.store
              if(typeof s?.lat !== 'number' || typeof s?.lon !== 'number') return null
              return (
                <Marker key={s.id} position={[s.lat, s.lon]} icon={storeIcon}>
                  <Popup>
                    <div className="text-sm">
                      <div className="font-medium">{s.name}</div>
                      {s.city && <div>{s.city}</div>}
                      <div><strong>{Number(o.price).toLocaleString()} {o.currency}</strong></div>
                      <div>Lat: {s.lat.toFixed(5)} | Lon: {s.lon.toFixed(5)}</div>
                    </div>
                  </Popup>
                </Marker>
              )
            })}
          </MapContainer>
        </div>
      </div>
    </div>
  )
}
