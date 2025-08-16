import unicodedata
def normalize_store_name(name: str) -> str:
    if not name:
        return ""
    name = unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode('ascii')
    return " ".join(name.lower().strip().split())
