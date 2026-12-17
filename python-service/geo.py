import math
import os
from typing import Optional
import httpx


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Compute great-circle distance in kilometers between two coordinates."""
    r = 6371.0
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lng2 - lng1)

    a = math.sin(d_phi / 2.0) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2.0) ** 2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return round(r * c, 2)


def estimate_walk_minutes(distance_km: float) -> int:
    """Average urban Indian walking pace (~4.5 km/h => ~13.3 min/km)."""
    return max(2, round(distance_km * 13.3))


async def google_maps_distance_km(
    origin_lat: float,
    origin_lng: float,
    dest_lat: float,
    dest_lng: float,
) -> Optional[dict]:
    """Use Google Maps Distance Matrix API if GOOGLE_MAPS_SERVER_API_KEY is configured."""
    api_key = os.getenv("GOOGLE_MAPS_SERVER_API_KEY", "").strip()
    if not api_key:
        return None

    url = "https://maps.googleapis.com/maps/api/distancematrix/json"
    params = {
        "origins": f"{origin_lat},{origin_lng}",
        "destinations": f"{dest_lat},{dest_lng}",
        "mode": "walking",
        "key": api_key,
    }
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()
            element = data["rows"][0]["elements"][0]
            if element.get("status") == "OK":
                meters = element["distance"]["value"]
                seconds = element["duration"]["value"]
                return {
                    "distance_km": round(meters / 1000.0, 2),
                    "walk_minutes": max(1, round(seconds / 60.0)),
                    "source": "google_maps_distance_matrix",
                }
    except Exception:
        return None
    return None
