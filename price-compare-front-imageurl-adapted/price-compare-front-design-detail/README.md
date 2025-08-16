# PriceCompare Front — Design + Détails (graphe + carte)

- Bouton **Voir détails** sur chaque produit
- Page **/product/:id** avec :
  - **Graphique** (Recharts) de l’historique des prix (1 ligne par magasin)
  - **Carte** (Leaflet) avec les magasins (lat/lon) du produit
- **Image adaptative** (object-contain) dans une zone au ratio **4:3** (pas de rognage)

## Lancer
```bash
npm install
cp .env.example .env   # VITE_API_BASE=http://127.0.0.1:8000
npm run dev            # http://127.0.0.1:5173
```


## Note backend
Ce front attend `image_url` dans la réponse de `/api/search/` pour chaque produit.
