from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
import json
from pathlib import Path

app = FastAPI(title="PNS 2019 Height Heatmap API")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Path configuration using pathlib (Robust)
# backend/app/main.py -> backend/data/processed/processed_data.json
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / 'data' / 'processed' / 'processed_data.json'

def get_data():
    """Helper to read data"""
    if not DATA_PATH.exists():
        return []
    with open(DATA_PATH, 'r', encoding='utf-8') as f:
        return json.load(f)

@app.get("/")
def health_check():
    return {"status": "ok", "service": "PNS 2019 Visualization Backend"}

@app.get("/api/meta")
def get_metadata():
    """Returns available filter options based on data"""
    data = get_data()
    if not data:
        return {"regions": [], "ufs": [], "sexes": []}

    regions = list(set(d['region'] for d in data))
    ufs = list(set(d['uf_sigla'] for d in data))
    sexes = list(set(d['sex'] for d in data))
    
    return {
        "regions": sorted(regions),
        "ufs": sorted(ufs),
        "sexes": sorted(sexes)
    }

@app.get("/api/heatmap")
def get_heatmap(
    region: Optional[List[str]] = Query(None),
    uf: Optional[List[str]] = Query(None),
    sex: Optional[List[str]] = Query(None)
):
    data = get_data()
    
    filtered = []
    for item in data:
        if region and item['region'] not in region:
            continue
        if uf and item['uf_sigla'] not in uf:
            continue
        if sex and item['sex'] not in sex:
            continue
        filtered.append(item)
        
    return filtered

if __name__ == "__main__":
    import uvicorn
    # When running this file directly, we reload relative to this file
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
