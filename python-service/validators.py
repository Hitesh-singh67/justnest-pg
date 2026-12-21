import re
from typing import List
from pydantic import BaseModel, Field

POPULAR_INDIAN_CITIES = [
    "Bengaluru",
    "Mumbai",
    "Delhi",
    "Gurugram",
    "Noida",
    "Pune",
    "Hyderabad",
    "Chennai",
    "Kolkata",
    "Jaipur",
    "Greater Noida",
    "Ghaziabad",
    "Faridabad",
    "Meerut",
    "Chandigarh",
    "Ahmedabad",
    "Lucknow",
    "Indore",
]

ALLOWED_PROPERTY_TYPES = {"PG", "APARTMENT", "INDEPENDENT_HOUSE"}

FORBIDDEN_NON_RENTAL_PATTERNS = [
    (r"\bopen\s+plot(s)?\b|\bresidential\s+plot(s)?\b|\bland\s+for\s+sale\b", "Plots and raw land are not allowed on JustNest"),
    (r"\bfor\s+sale\b", "Outright property sales are not allowed on JustNest (rental stays only)"),
    (r"\bbuy\s+(home|house|flat|plot|apartment|villa)\b", "Property buy/sell listings are not allowed on JustNest"),
    (r"\bcommercial\s+(space|office|shop|showroom)\b", "Commercial spaces are not allowed on JustNest"),
]


class SharingValidationItem(BaseModel):
    sharing_type: str
    monthly_rent: int = Field(gt=0)
    total_beds: int = Field(ge=1)
    available_beds: int = Field(ge=0)


class PgValidationRequest(BaseModel):
    property_type: str = "PG"
    city: str = "Bengaluru"
    title: str
    description: str
    pg_only_confirmed: bool = True
    sharing_options: List[SharingValidationItem] = Field(default_factory=list)


class PgValidationResponse(BaseModel):
    valid: bool
    errors: List[str]
    warnings: List[str]


def validate_pg_listing(payload: PgValidationRequest) -> PgValidationResponse:
    errors: List[str] = []
    warnings: List[str] = []

    prop_type = payload.property_type.strip().upper()
    if prop_type not in ALLOWED_PROPERTY_TYPES:
        errors.append(
            "Property type must be PG, APARTMENT, or INDEPENDENT_HOUSE. Plots, sales, and commercial spaces are prohibited."
        )

    city_clean = payload.city.strip()
    if len(city_clean) < 2 or not re.match(r"^[A-Za-z][A-Za-z\s.\-()]{1,59}$", city_clean):
        errors.append(f"'{payload.city}' is not a valid Indian city name.")

    if not payload.pg_only_confirmed:
        errors.append("Owner must confirm compliance with JustNest residential rental policy.")

    combined_text = f"{payload.title} {payload.description}".lower()
    for pattern, reason in FORBIDDEN_NON_RENTAL_PATTERNS:
        if re.search(pattern, combined_text, re.IGNORECASE):
            errors.append(reason)

    if not payload.sharing_options:
        errors.append("At least one room, sharing, or BHK unit configuration is required.")
    else:
        for opt in payload.sharing_options:
            if opt.available_beds > opt.total_beds:
                errors.append(
                    f"{opt.sharing_type}: available beds/units ({opt.available_beds}) cannot exceed total ({opt.total_beds})."
                )
            if opt.monthly_rent < 1500 or opt.monthly_rent > 350000:
                warnings.append(
                    f"{opt.sharing_type}: monthly rent INR {opt.monthly_rent} looks unusual."
                )

    return PgValidationResponse(valid=len(errors) == 0, errors=errors, warnings=warnings)
