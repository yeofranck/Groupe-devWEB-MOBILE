# DRF PriceCompare (images + auth obligatoire)

- Utilisateurs: `core.CustomUser`
- Auth token obligatoire (sauf /api/register et /api/token)
- Produits avec image (`Product.image`)
- Historique des prix (PriceHistory)
- CORS activé pour le front (dev)
- Docs: /docs (Swagger), /redoc

## Setup
```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py makemigrations core
python manage.py migrate
python manage.py loaddata core/fixtures/sample.json
python manage.py runserver
```
