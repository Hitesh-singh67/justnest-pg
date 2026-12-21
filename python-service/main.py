import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

from validators import POPULAR_INDIAN_CITIES, PgValidationRequest, PgValidationResponse, validate_pg_listing
from geo import haversine_km, estimate_walk_minutes, google_maps_distance_km

app = FastAPI(
    title="JustNest Residential Stays Validation & Geo Service",
    description="Python microservice for Pan-India PG, Apartment & Independent House validation, proximity scoring, and market benchmarks.",
    version="2.0.0",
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
        "pgOnlyEnforced": False,
        "supportedPropertyTypes": ["PG", "APARTMENT", "INDEPENDENT_HOUSE"],
        "region": "Pan-India",
        "supportedCities": POPULAR_INDIAN_CITIES,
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
        "region": "Pan-India",
        "supported_cities": POPULAR_INDIAN_CITIES,
        "supported_property_types": ["PG", "APARTMENT", "INDEPENDENT_HOUSE"],
        "policy": "Verified residential stays only (PGs, Apartments & Independent Houses)",
        "city_benchmarks": {
            "Bengaluru": {"avg_rent_inr": 19500, "top_hubs": ["Indiranagar", "Koramangala", "Whitefield", "HSR Layout"]},
            "Mumbai": {"avg_rent_inr": 28500, "top_hubs": ["Bandra West", "Powai", "Andheri West", "Lower Parel"]},
            "Delhi": {"avg_rent_inr": 18000, "top_hubs": ["Hauz Khas", "Vasant Vihar", "DU North Campus", "Greater Kailash"]},
            "Gurugram": {"avg_rent_inr": 21500, "top_hubs": ["DLF Cyber City", "Golf Course Road", "Sector 45"]},
            "Pune": {"avg_rent_inr": 15200, "top_hubs": ["Koregaon Park", "Hinjewadi", "Viman Nagar"]},
            "Hyderabad": {"avg_rent_inr": 16400, "top_hubs": ["Gachibowli", "Jubilee Hills", "HITEC City"]},
            "Noida": {"avg_rent_inr": 13500, "top_hubs": ["Sector 62", "Sector 18", "Sector 126"]},
            "Meerut": {"avg_rent_inr": 7800, "top_hubs": ["MIET Modipuram", "CCS University", "Shastri Nagar"]},
        },
    }
