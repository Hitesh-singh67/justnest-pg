import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

from validators import DELHI_NCR_CITIES, PgValidationRequest, PgValidationResponse, validate_pg_listing
from geo import haversine_km, estimate_walk_minutes, google_maps_distance_km

app = FastAPI(
    title="JustNest PG-Only Validation & Geo Service",
    description="Python microservice for strict PG-only listing compliance, Delhi NCR scoping, Google Maps/Haversine proximity, and market insights.",
    version="1.1.0",
)

allowed_origins = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class DistancePoint(BaseModel):
    id: str
    name: str
    lat: float
    lng: float


class DistanceRequest(BaseModel):
    origin_lat: float
    origin_lng: float
    targets: List[DistancePoint]


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "justnest-python",
        "pgOnlyEnforced": True,
        "region": "Delhi NCR",
        "supportedCities": DELHI_NCR_CITIES,
    }


@app.post("/api/validate-pg-listing", response_model=PgValidationResponse)
def validate_listing_endpoint(payload: PgValidationRequest):
    return validate_pg_listing(payload)


@app.post("/api/distance/nearest")
async def compute_distances(payload: DistanceRequest):
    results = []
    for target in payload.targets:
        gmaps = await google_maps_distance_km(
            payload.origin_lat, payload.origin_lng, target.lat, target.lng
        )
        if gmaps:
            results.append({"id": target.id, "name": target.name, **gmaps})
        else:
            dist = haversine_km(payload.origin_lat, payload.origin_lng, target.lat, target.lng)
            results.append(
                {
                    "id": target.id,
                    "name": target.name,
                    "distance_km": dist,
                    "walk_minutes": estimate_walk_minutes(dist),
                    "source": "haversine_fallback",
                }
            )
    results.sort(key=lambda item: item["distance_km"])
    return {"results": results}


@app.get("/api/analytics/market")
def market_overview():
    return {
        "region": "Delhi NCR",
        "supported_cities": DELHI_NCR_CITIES,
        "policy": "100% Paying Guest (PG) accommodations only",
        "city_benchmarks": {
            "Delhi": {"avg_rent_inr": 13500, "top_hubs": ["DU North Campus", "Mukherjee Nagar", "Hauz Khas / IIT", "Laxmi Nagar"]},
            "Gurugram": {"avg_rent_inr": 14800, "top_hubs": ["DLF Cyber City", "Udyog Vihar", "Sector 14", "HUDA City Centre / Sector 45"]},
            "Noida": {"avg_rent_inr": 11200, "top_hubs": ["Sector 62 IT Hub", "Sector 125/126 Amity", "Sector 18"]},
            "Greater Noida": {"avg_rent_inr": 8600, "top_hubs": ["Knowledge Park II", "Knowledge Park III", "Pari Chowk"]},
            "Ghaziabad": {"avg_rent_inr": 8400, "top_hubs": ["Indirapuram", "Vaishali Metro", "Kaushambi"]},
            "Faridabad": {"avg_rent_inr": 8900, "top_hubs": ["Sector 15", "Bata Chowk Metro", "NIT Faridabad"]},
            "Meerut": {"avg_rent_inr": 7600, "top_hubs": ["MIET Modipuram", "CCS University", "Shastri Nagar", "Subharti University"]},
        },
    }
