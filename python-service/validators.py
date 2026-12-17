import re
from typing import List, Optional
from pydantic import BaseModel, Field

DELHI_NCR_CITIES = [
    "Delhi",
    "Gurugram",
    "Noida",
    "Greater Noida",
    "Ghaziabad",
    "Faridabad",
    "Meerut",
]

FORBIDDEN_NON_PG_PATTERNS = [
    (r"\b[1-5]\s*bhk\b", "BHK apartments/flats are not allowed on JustNest (PGs only)"),
    (r"\bflat(s)?\b", "Flats are not allowed on JustNest (PGs only)"),
    (r"\bapartment(s)?\b", "Apartments are not allowed on JustNest (PGs only)"),
    (r"\bplot(s)?\b", "Plots are not allowed on JustNest (PGs only)"),
    (r"\bvilla(s)?\b", "Villas are not allowed on JustNest (PGs only)"),
    (r"\bduplex\b", "Duplex homes are not allowed on JustNest (PGs only)"),
    (r"\bfull[\s-]*house\b", "Full-house rentals are not allowed on JustNest (PGs only)"),
    (r"\bindependent[\s-]*house\b", "Independent house rentals are not allowed on JustNest (PGs only)"),
    (r"\bfor\s+sale\b", "Property sales are not allowed on JustNest (PGs only)"),
    (r"\bbuy\s+(home|house|flat|plot)\b", "Property sales are not allowed on JustNest (PGs only)"),
    (r"\bcommercial\s+space\b", "Commercial spaces are not allowed on JustNest (PGs only)"),
]


class SharingValidationItem(BaseModel):
    sharing_type: str
    monthly_rent: int = Field(gt=0)
    total_beds: int = Field(ge=1)
    available_beds: int = Field(ge=0)


class PgValidationRequest(BaseModel):
    property_type: str = "PG"
    city: str = "Gurugram"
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

    if payload.property_type.strip().upper() != "PG":
        errors.append("Property type must strictly be 'PG'. Flats, plots, sales, and full-house rentals are prohibited.")

    if payload.city.strip().lower() not in {c.lower() for c in DELHI_NCR_CITIES}:
        errors.append(
            f"City '{payload.city}' is outside Delhi NCR. Only Delhi NCR cities ({', '.join(DELHI_NCR_CITIES)}) are supported."
        )

    if not payload.pg_only_confirmed:
        errors.append("Owner must confirm this is strictly a Paying Guest (PG) accommodation.")

    combined_text = f"{payload.title} {payload.description}".lower()
    for pattern, reason in FORBIDDEN_NON_PG_PATTERNS:
        if re.search(pattern, combined_text, re.IGNORECASE):
            errors.append(reason)

    if not payload.sharing_options:
        errors.append("At least one PG bed/sharing option (Single, Double, Triple, or 4+ Sharing) is required.")
    else:
        for opt in payload.sharing_options:
            if opt.available_beds > opt.total_beds:
                errors.append(
                    f"{opt.sharing_type}: available beds ({opt.available_beds}) cannot exceed total beds ({opt.total_beds})."
                )
            if opt.monthly_rent < 2000 or opt.monthly_rent > 80000:
                warnings.append(
                    f"{opt.sharing_type}: monthly rent INR {opt.monthly_rent} looks unusual for a Delhi NCR PG."
                )

    return PgValidationResponse(valid=len(errors) == 0, errors=errors, warnings=warnings)
